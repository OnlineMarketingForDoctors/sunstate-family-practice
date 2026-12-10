// Minifies the site's stylesheet and script in out/ and gives them content-hashed names, so browsers can cache them
// for a year (Cache-Control in vercel.json) and still get the new copy after every change. Run by
// tools/vercel-build.sh after `next build`, before tools/build-output.mjs:
//
//   node tools/minify-assets.mjs
//
// public/assets/styles.css and main.js stay readable in the repo; out/assets gets styles.<hash>.css and
// main.<hash>.js next to them (the unhashed copies stay, minified, for anything that still asks for them), and every
// page in out/ (HTML and Next's .txt payloads) is pointed at the hashed names. Uses the minifiers bundled with Next.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {createRequire} from 'node:module'

const require = createRequire(import.meta.url)
const postcss = require('postcss')
const cssnano = require('next/dist/compiled/cssnano-simple')
const {minify} = require('next/dist/compiled/terser')

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const OUT = path.join(ROOT, 'out')
const ASSETS = [
  // the hashed copy stays in /assets/, so the stylesheet's relative url(img/...) still resolves
  {name: 'styles.css', min: async (s) => (await postcss([cssnano()]).process(s, {from: undefined})).css},
  // top-level names are kept (terser's default), so nothing outside the script loses a name it uses
  {name: 'main.js', min: async (s) => (await minify(s, {compress: true, mangle: true})).code},
]

const renames = {}
for (const a of ASSETS) {
  const file = path.join(OUT, 'assets', a.name)
  const src = fs.readFileSync(file, 'utf8')
  const code = await a.min(src)
  if (!code) throw new Error(`minify-assets: ${a.name} came out empty`)
  const hash = crypto.createHash('sha256').update(code).digest('hex').slice(0, 10)
  const ext = path.extname(a.name)
  const hashed = `${path.basename(a.name, ext)}.${hash}${ext}`
  fs.writeFileSync(file, code)
  fs.writeFileSync(path.join(OUT, 'assets', hashed), code)
  renames[`/assets/${a.name}`] = `/assets/${hashed}`
  console.log(`minify-assets: ${a.name} ${src.length} -> ${code.length} bytes as ${hashed}`)
}

// point every page at the hashed names (the address can't be followed by more of a name, e.g. styles.css.map)
const pattern = new RegExp(`(${Object.keys(renames).map((k) => k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|')})(?![\\w.-])`, 'g')
let pages = 0
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (p !== path.join(OUT, 'studio')) walk(p)
    } else if (/\.(html|txt)$/.test(e.name)) {
      const s = fs.readFileSync(p, 'utf8')
      const t = s.replace(pattern, (m) => renames[m])
      if (t !== s) {
        fs.writeFileSync(p, t)
        pages++
      }
    }
  }
}
walk(OUT)
if (!pages) throw new Error('minify-assets: no page links to the stylesheet or script')
console.log(`minify-assets: ${pages} files point at the hashed names`)
