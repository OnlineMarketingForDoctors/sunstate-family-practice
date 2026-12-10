// The deployment in Vercel's Build Output API format (.vercel/output), so redirects edited in Sanity become real
// redirects (lib/site/redirects.js). Run by tools/vercel-build.sh after `next build`:
//
//   node tools/build-output.mjs
//
// .vercel/output/static is a copy of out/, and .vercel/output/config.json holds the routes: everything in vercel.json
// (headers, including X-Robots-Tag, redirects, rewrites), the trailing-slash redirects and the redirects from Site
// settings saved by the build in .redirects.json. When this folder exists Vercel serves it instead of out/, and still
// applies vercel.json's own routing ahead of these routes.
import fs from 'node:fs'
import path from 'node:path'
import {getTransformedRoutes} from '@vercel/routing-utils'

// every address without a trailing slash redirects to the one with it (as `trailingSlash` in next.config.mjs)
const TRAILING_SLASH = true
// the live domain: the site is served on www, and the bare domain redirects to it (below)
const DOMAIN = 'sunstatefamilypractice.com.au'
const WWW = `https://www.${DOMAIN}`
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const OUT = path.join(ROOT, '.vercel', 'output')
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))
const file = path.join(ROOT, '.redirects.json')
const editor = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []

// any redirects in vercel.json come first; the site's redirects are edited in Sanity (lib/site/redirects.js)
const fixed = new Set((vercel.redirects || []).map((r) => r.source))
const extra = editor.filter((r) => !fixed.has(r.source))

const {routes, error} = getTransformedRoutes({
  // the trailing-slash redirects live here, not in vercel.json: Vercel runs vercel.json's routing ahead of these routes,
  // so a trailingSlash there would send /pricing to /pricing/ before the redirect below could send it to /fees/
  trailingSlash: TRAILING_SLASH,
  headers: vercel.headers,
  redirects: [...(vercel.redirects || []), ...extra],
  rewrites: vercel.rewrites,
})
if (error) {
  console.error('build-output: invalid routes', error)
  process.exit(1)
}
// a redirect also catches its address without the trailing slash, and runs before the trailing-slash redirect, so
// /pricing goes straight to /fees/ in one hop instead of /pricing -> /pricing/ -> /fees/
const slash = routes.findIndex((r) => r.status === 308 && r.headers?.Location === '/$1/')
if (slash >= 0) {
  const sources = new Set(extra.filter((r) => !r.source.includes('(') && !r.source.includes(':')).map((r) => r.source))
  const exact = routes.filter((r, i) => i > slash && r.headers?.Location && r.src.endsWith('/$') && sources.has(r.src.slice(1, -1)))
  for (const r of exact) {
    routes.splice(routes.indexOf(r), 1)
    r.src = r.src.slice(0, -2) + '/?$'
  }
  routes.splice(slash, 0, ...exact)
}
// the site's address is https://www.<domain> (S.LIVE in lib/site/sitedata.js): the bare domain redirects there with a
// 301 in one hop, straight to the final page. Each redirect above gets a copy for the bare domain that points at the
// www address (so https://domain/pricing goes straight to https://www.domain/fees/, and https://domain/about-us to
// https://www.domain/about-us/), then everything else on it goes to the same path on www. http:// is turned into
// https:// by Vercel itself (a 308 it adds ahead of these routes, which can't be turned off).
const APEX = {type: 'host', value: DOMAIN}
const first = routes.findIndex((r) => r.headers?.Location)
const apex = routes
  .filter((r) => r.headers?.Location && r.status >= 300 && r.status < 400)
  .map((r) => {
    const to = r.headers.Location
    return {...r, has: [APEX], status: 301, headers: {...r.headers, Location: to.startsWith('/') ? WWW + to : to}}
  })
apex.push({src: '^/(.*)$', has: [APEX], status: 301, headers: {Location: `${WWW}/$1`}})
routes.splice(first < 0 ? 0 : first, 0, ...apex)

// addresses that match no file get the site's 404 page with a 404 status
routes.push({handle: 'error'}, {status: 404, src: '^(?!/studio/).*$', dest: '/404.html'})

fs.rmSync(OUT, {recursive: true, force: true})
fs.mkdirSync(OUT, {recursive: true})
fs.cpSync(path.join(ROOT, 'out'), path.join(OUT, 'static'), {recursive: true})
fs.writeFileSync(path.join(OUT, 'config.json'), JSON.stringify({version: 3, routes}, null, 1) + '\n')
console.log(`build-output: ${routes.length} routes, ${extra.length} redirects from Site settings`)
