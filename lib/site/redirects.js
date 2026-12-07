// Redirects editors add in Sanity (Site settings > Redirects). The site is static files, so a redirect has to be part of
// Vercel's routing: build() calls setEditorRedirects(), which
//   - points the site's own links at the new address directly (REDIRECTS in render.js, used by localHref, and
//     redirectLinks(), run on every page by write() in pages.js), and
//   - saves the list to .redirects.json, which tools/build-output.mjs (run by tools/vercel-build.sh after next build)
//     adds to the deployment's routes with the redirects in vercel.json.
// Redirects that never change live in vercel.json (and REDIRECTS in render.js), not here.
import fs from 'node:fs'
import path from 'node:path'
import {REDIRECTS} from './render.js'

export const REDIRECTS_FILE = path.join(process.cwd(), '.redirects.json')

const OWN = /^https?:\/\/(?:www\.)?sunstatefamilypractice\.com\.au/i

/** One editor redirect in vercel.json's shape ({source, destination, statusCode: 301 or 302}), or null when it can't be used. */
export function normalizeRedirect(r) {
  let from = String(r?.from || '').trim().replace(OWN, '').split(/[?#]/)[0]
  let to = String(r?.to || '').trim().replace(OWN, '') || ''
  if (!from.startsWith('/') || /\s/.test(from) || !to || /\s/.test(to)) return null
  if (!to.startsWith('/') && !/^https?:\/\//i.test(to)) return null
  const section = from.endsWith('*')
  if (section) from = from.replace(/\/?\*$/, '')
  // pages end with / on this site; files (with an extension) don't
  const slash = (p) => (/\.[a-z0-9]+$/i.test(p) || p.endsWith('/') ? p : p + '/')
  from = slash(from)
  if (to.startsWith('/')) to = to.includes('?') || to.includes('#') ? to : slash(to)
  if (from === '/' || /^\/studio(\/|$)/.test(from) || (!section && from === to)) return null
  return {source: section ? `${from}(.*)` : from, destination: to, statusCode: r.permanent === false ? 302 : 301}
}

// for isRedirected: redirected addresses, and the path prefixes of sections redirected with *
const EDITOR = new Set()
const SECTIONS = []
const SECTION_TO = new Map()

/** Whether an address on this site is redirected from Site settings (so it isn't listed as a page). */
export const isRedirected = (p) => EDITOR.has(p) || SECTIONS.some((s) => p.startsWith(s))

/** Use the redirects from Site settings for this build (none in local builds without Sanity). */
export function setEditorRedirects(list) {
  const out = []
  SECTIONS.length = 0
  SECTION_TO.clear()
  EDITOR.clear()
  for (const r of list || []) {
    const n = normalizeRedirect(r)
    if (!n) {
      console.warn(`redirect skipped (check it in Site settings > Redirects): ${r?.from} -> ${r?.to}`)
      continue
    }
    out.push(n)
    if (n.source.endsWith('(.*)')) {
      SECTIONS.push(n.source.slice(0, -4))
      SECTION_TO.set(n.source.slice(0, -4), n.destination)
    } else {
      EDITOR.add(n.source)
      REDIRECTS[n.source] = n.destination
    }
  }
  fs.writeFileSync(REDIRECTS_FILE, JSON.stringify(out, null, 1) + '\n')
  return out
}

/** Point links to an address redirected in Site settings straight at its new address. */
export function redirectLinks(html) {
  if (!EDITOR.size && !SECTIONS.length) return html
  return html.replace(/(<a\b[^>]*\shref=")(\/[^"#?]*)/g, (whole, start, href) => {
    if (EDITOR.has(href)) return start + REDIRECTS[href].replaceAll('&', '&amp;')
    const section = SECTIONS.find((x) => href.startsWith(x))
    return section ? start + SECTION_TO.get(section).replaceAll('&', '&amp;') : whole
  })
}
