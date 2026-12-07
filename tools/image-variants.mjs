// Smaller WebP copies of the site's own photos, for responsive images (srcset, see lib/site/images.js).
//
//   node tools/image-variants.mjs
//
// For each photo in public/assets/img (not the copies themselves), writes public/assets/img/_w/<width>/<same path>
// for every width in WIDTHS smaller than the photo, and records each photo's size and copies in
// content/image-variants.json, which the build reads. Existing copies are kept unless the photo's file size changed
// since the last run (file dates aren't reliable after a git checkout), so a run only does new or changed photos. The Vercel build runs it (tools/vercel-build.sh) before the site.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const IMG = path.join(ROOT, 'public', 'assets', 'img')
const OUT = path.join(IMG, '_w')
const MANIFEST = path.join(ROOT, 'content', 'image-variants.json')
export const WIDTHS = [480, 800, 1200, 1600]
const QUALITY = 78

function photos(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((d) => {
    const p = path.join(dir, d.name)
    if (d.isDirectory()) return p === OUT ? [] : photos(p)
    return /\.(webp|jpe?g|png)$/i.test(d.name) && !/^favicon/i.test(d.name) ? [p] : []
  })
}

const before = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {}
const manifest = {}
let made = 0
for (const file of photos(IMG).sort()) {
  const rel = path.relative(IMG, file).split(path.sep).join('/')
  const {width, height} = await sharp(file).metadata()
  const bytes = fs.statSync(file).size
  const changed = before['/assets/img/' + rel]?.bytes !== bytes
  const widths = []
  for (const w of WIDTHS) {
    if (w >= width * 0.9) continue
    const dest = path.join(OUT, String(w), rel.replace(/\.(jpe?g|png)$/i, '.webp'))
    if (changed || !fs.existsSync(dest)) {
      fs.mkdirSync(path.dirname(dest), {recursive: true})
      await sharp(file).resize({width: w}).webp({quality: QUALITY, effort: 5}).toFile(dest)
      made++
    }
    widths.push(w)
  }
  manifest['/assets/img/' + rel] = {w: width, h: height, bytes, widths}
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n')
console.log(`image variants: ${Object.keys(manifest).length} photos, ${made} copies written`)
