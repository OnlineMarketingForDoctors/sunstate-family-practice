// Responsive images: every <img> gets a srcset and sizes when a page is written (responsiveImages, called by write()
// in pages.js), so phones download a small copy and no photo is shrunk much by CSS.
//
//   - The site's own photos (/assets/img/...): smaller WebP copies made by tools/image-variants.mjs, listed in
//     content/image-variants.json. Run that script after adding or replacing a photo (the Vercel build runs it too).
//   - Sanity photos (cdn.sanity.io): the image CDN resizes on request (w=...), and auto=format serves WebP or AVIF.
//   - sizes says how wide the photo is shown, per slot (the img's first class, else its nearest ancestor's), measured
//     on the built site at phone, tablet and desktop widths. Unknown slots get a safe default.
// YouTube thumbnails, SVGs and PNGs are left as they are.

import fs from 'node:fs'
import path from 'node:path'

let VARIANTS = null
function variants() {
  if (!VARIANTS) {
    const file = path.join(process.cwd(), 'content', 'image-variants.json')
    VARIANTS = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  }
  return VARIANTS
}

// widths offered for Sanity photos
const CDN_WIDTHS = [480, 800, 1200, 1600, 2000]

// how wide each slot's photo is drawn: [phone (≤480px) in vw, tablet (≤900px) in vw, desktop in px or a CSS length].
// Measured with Playwright at 390, 768, 1366 and 1920px wide. Photos cropped to fill their box (object-fit: cover) are
// drawn wider than the box when the box is taller than the photo, so those values can exceed 100vw (a full-height hero
// on a phone shows a slice of a photo drawn about five screens wide).
const SLOTS = {
  about__img: [108, 108, 1075],
  about__img2: [92, 92, 367],
  allsvc__img: [92, 92, 446],
  article__feat: [89, 90, 546],
  'doc-hero__photo': [69, 42, 404],
  faq__img: [92, 92, 345],
  'fb-area': [82, 87, 220],
  fees__img: [64, 64, 493],
  'fp-split__img': [92, 92, 1000],
  'fp-tablecard__img': [82, 86, 488],
  'fp-tbm__img': [111, 111, 672],
  'fp-tbm__sat': [32, 33, 200],
  hubcard: [92, 45, 283],
  local__sat: [122, 122, 792],
  mate__link: [62, 39, 283],
  mvv__panel: [164, 96, 1000],
  ncard: [92, 92, 593],
  pcompare__img: [92, 92, 325],
  principal__photo: [32, 23, 199],
  principal__team: [92, 92, 681],
  process__media: [92, 92, 710],
  'prose-img': [92, 92, 773],
  'ps-check__img': [110, 110, 642],
  'ps-img': [113, 113, 1040],
  'ps-sat': [51, 53, 396],
  psteps__img: [92, 92, 496],
  rel: [92, 92, 584],
  rights__img: [92, 51, 656],
  stage: [78, 78, 360],
  step__img: [63, 77, 400],
  stmt__img: [161, 123, 902],
  stmt__sat: [53, 40, 288],
  story: [80, 92, 783],
  svc__card: [90, 90, 470],
  tbm__main: [102, 90, 642],
  tbm__sat: [39, 36, 260],
  vcard: [92, 92, 773],
  yt: [92, 92, 720],
}
Object.assign(SLOTS, {
  phero__bg: [500, 210, '135vw'],
  svc__bg: [660, 350, '130vw'],
  local__bg: [385, 220, '120vw'],
  final__bg: [135, 395, '170vw'],
  'ps-band__bg': [140, 190, '130vw'],
  'fp-bulk__bg': [100, 100, '100vw'],
})
const DEFAULT = [100, 100, 800]

const sizesFor = (slot) => {
  const s = SLOTS[slot] || DEFAULT
  return `(max-width: 480px) ${s[0]}vw, (max-width: 900px) ${s[1]}vw, ${typeof s[2] === 'number' ? s[2] + 'px' : s[2]}`
}

/** srcset for one image address (plain text, not HTML-escaped), or null when it has no smaller copies. */
export function srcsetFor(src) {
  const raw = src.replaceAll('&amp;', '&')
  if (raw.startsWith('/assets/img/')) {
    const v = variants()[raw.split('?')[0]]
    if (!v || !v.widths.length) return null
    const rel = raw.slice('/assets/img/'.length).replace(/\.(jpe?g|png)$/i, '.webp')
    return [...v.widths.map((w) => `/assets/img/_w/${w}/${rel} ${w}w`), `${raw} ${v.w}w`].join(', ')
  }
  const cdn = /^https:\/\/cdn\.sanity\.io\/images\/[^?]+-(\d+)x(\d+)\.\w+(\?.*)?$/.exec(raw)
  if (cdn) {
    const [, nw, nh, query = ''] = cdn
    const base = raw.split('?')[0]
    const params = new URLSearchParams(query.slice(1))
    const asked = Number(params.get('w')) || Number(nw)
    const ratio = params.get('h') && params.get('fit') === 'crop' ? Number(params.get('h')) / asked : null
    const top = Math.min(asked, Number(nw))
    const widths = [...CDN_WIDTHS.filter((w) => w < top * 0.9), top]
    if (widths.length < 2) return null
    return widths
      .map((w) => {
        const p = new URLSearchParams(params)
        p.set('w', String(w))
        if (ratio) p.set('h', String(Math.round(w * ratio)))
        if (!p.has('auto')) p.set('auto', 'format')
        return `${base}?${p} ${w}w`
      })
      .join(', ')
  }
  return null
}

const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'area', 'wbr', 'col', 'embed', 'track', 'path', 'circle', 'rect'])
const firstClass = (attrs) => (/\sclass="([^"]*)"/.exec(attrs)?.[1] || '').trim().split(/\s+/)[0] || ''

/** Add srcset and sizes to every <img> that has smaller copies and doesn't set its own. */
export function responsiveImages(html) {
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
      if (/\ssrcset=/.test(whole)) continue
      const src = /\ssrc="([^"]*)"/.exec(whole)
      const srcset = src && srcsetFor(src[1])?.replaceAll('&', '&amp;')
      if (!srcset) continue
      let slot = firstClass(attrs)
      if (!SLOTS[slot]) slot = [...stack].reverse().map((s) => s.cls.find((c) => SLOTS[c]) || '').find(Boolean) || slot
      // lazy images may let the browser use their laid-out width ("auto"), except photos drawn wider than their box
      const s = SLOTS[slot] || DEFAULT
      const auto = /\sloading="lazy"/.test(whole) && s[0] <= 100 && s[1] <= 100 && typeof s[2] === 'number'
      const sizes = (auto ? 'auto, ' : '') + sizesFor(slot)
      const tail = whole.endsWith('/>') ? 2 : 1
      edits.push([m.index, whole.slice(0, -tail).replace(/\s+$/, '') + ` srcset="${srcset}" sizes="${sizes}"` + whole.slice(-tail), whole.length])
      continue
    }
    if (!VOID.has(tag) && !attrs.trim().endsWith('/')) stack.push({tag, cls: (/\sclass="([^"]*)"/.exec(attrs)?.[1] || '').trim().split(/\s+/)})
  }
  for (let i = edits.length - 1; i >= 0; i--) {
    const [at, tag, len] = edits[i]
    html = html.slice(0, at) + tag + html.slice(at + len)
  }
  return html
}

/**
 * Lazy-load what's below the fold: every <img> and <iframe> after the page's first section (its hero) gets
 * loading="lazy" unless it sets loading itself. The first photo in the hero section (the hero photo, an article's
 * featured photo, the first card on the News page) is always eager. Measured at phone and desktop sizes, nothing else
 * eager is off the first screen; the few lazy photos that are on it load as soon as the page is laid out.
 * Run before responsiveImages (its sizes="auto" only applies to lazy images).
 */
export function lazyLoad(html) {
  const heroEnd = html.indexOf('</section>')
  let first = true
  return html.replace(/<(img|iframe)\b([^>]*?)(\/?)>/gi, (whole, tag, attrs, slash, at) => {
    if (tag.toLowerCase() === 'img' && first) {
      first = false
      if (at < heroEnd) return whole.replace(/\sloading="lazy"/, '')
    }
    if (at < heroEnd || /\sloading=/.test(attrs)) return whole
    return `<${tag}${attrs} loading="lazy"${slash}>`
  })
}
