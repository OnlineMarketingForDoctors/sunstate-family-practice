// Alt text for every photo on the site, filled in when a page is written (fillAlts, called by write() in pages.js).
//
// Templates often write alt="" for photos; this gives each one the best description known for that image:
//   1. the "Alt text" an editor entered for that image in Sanity (any photo field or inline
//      image: photoSrc and ptToBlocks in sanity.js record it), wherever the image appears;
//   2. otherwise a default from the content it shows: a doctor's name, an article's title, a service or suburb name,
//      a video's title;
//   3. otherwise the description in content/image-alts.json (the site's own photos, including those placed by code).
// Images inside a container hidden from screen readers (aria-hidden="true": background photos behind text) keep
// alt="", as accessibility guidelines ask for decorative images.

import fs from 'node:fs'

const EDITOR = new Map()
const FILE = new Map()
const DEFAULT = new Map()
const key = (src) => String(src || '').split('?')[0]

/** Record the alt text an editor entered for an image. */
export function setAlt(src, alt) {
  if (src && alt && alt.trim()) EDITOR.set(key(src), alt.trim())
}

/** Record a fallback description, used when no editor text exists; the first one recorded wins. */
export function setDefaultAlt(src, alt) {
  const k = key(src)
  if (src && alt && alt.trim() && !DEFAULT.has(k)) DEFAULT.set(k, alt.trim())
}

/** Descriptions of the site's own photos (content/image-alts.json), used after the defaults above. */
export function loadAltFile(file) {
  for (const [src, alt] of Object.entries(JSON.parse(fs.readFileSync(file, 'utf8')))) FILE.set(key(src), alt)
}

export const altFor = (src) => EDITOR.get(key(src)) || DEFAULT.get(key(src)) || FILE.get(key(src)) || ''

const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'area', 'wbr', 'col', 'embed', 'track', 'path', 'circle', 'rect'])
const attr = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** Fill alt="" on every image that isn't inside an aria-hidden container. */
export function fillAlts(html) {
  const stack = []
  const edits = []
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    const [whole, close, name, attrs] = m
    const tag = name.toLowerCase()
    if (close) {
      const i = stack.map((s) => s.tag).lastIndexOf(tag)
      if (i >= 0) stack.length = i
      continue
    }
    if (tag === 'img') {
      if (/\salt=""/.test(whole) && !stack.some((s) => s.hidden) && !/aria-hidden="true"/.test(whole)) {
        const src = /\ssrc="([^"]*)"/.exec(whole)
        const alt = src && altFor(src[1].replaceAll('&amp;', '&'))
        if (alt) edits.push([m.index, whole.replace(/\salt=""/, ` alt="${attr(alt)}"`), whole.length])
      }
      continue
    }
    if (!VOID.has(tag) && !attrs.trim().endsWith('/')) stack.push({tag, hidden: /aria-hidden="true"/.test(attrs)})
  }
  for (let i = edits.length - 1; i >= 0; i--) {
    const [at, tag, len] = edits[i]
    html = html.slice(0, at) + tag + html.slice(at + len)
  }
  return html
}
