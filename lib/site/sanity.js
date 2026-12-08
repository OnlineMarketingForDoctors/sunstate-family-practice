// Editable content from Sanity, shaped like the build's local data.
//
// The build reads Sanity when SANITY_READ_TOKEN is set (as on Vercel) and must succeed then, so stale
// content is never published by accident. Without a token it falls back to the content in this repo.
import fs from 'node:fs'
import {createClient} from '@sanity/client'
import {e, escText, stripTags} from './util.js'
import {setAlt} from './alt.js'

export const PROJECT_ID = '7kczfaut'
export const DATASET = 'production'
export const IMG = '?w=1600&fit=max&auto=format'

// rich text with image URLs resolved
const RT = '[]{..., _type == "image" => {..., "url": asset->url}}'
export const QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "fees": *[_id == "feesPage"][0],
  "doctors": *[_type == "doctor"] | order(order asc) {..., "slug": slug.current, "photo": photo.asset->url, "thumb": videoThumbnail.asset->url, bio${RT}},
  "posts": *[_type == "post"] | order(publishedAt desc) {..., "slug": slug.current, "topic": coalesce(topic->key.current, topic), "image": image.asset->url, body${RT}},
  "topics": *[_type == "newsCategory" && defined(key.current)] | order(order asc) {name, "key": key.current},
  "pages": *[_type == "page" && defined(path)] {path, sections, seoTitle, seoDescription, noindex, cardTitle, cardText, cardImage}
}`

export async function fetchContent() {
  // a saved copy of the query result, for checking a build offline
  if (process.env.SANITY_CONTENT_FILE) return JSON.parse(fs.readFileSync(process.env.SANITY_CONTENT_FILE, 'utf8'))
  const token = process.env.SANITY_READ_TOKEN
  if (!token) return null
  const client = createClient({projectId: PROJECT_ID, dataset: DATASET, apiVersion: '2024-01-01', token, useCdn: false, perspective: 'published'})
  return client.fetch(QUERY)
}

// ------------------------------------------------------------- rich text -> build blocks

function spans(block) {
  const links = Object.fromEntries((block.markDefs || []).filter((m) => m._type === 'link').map((m) => [m._key, m]))
  const open = (m) => (m === 'strong' ? '<strong>' : m === 'em' ? '<em>' : `<a href="${e(links[m].href || '')}">`)
  const close = (m) => (m === 'strong' ? '</strong>' : m === 'em' ? '</em>' : '</a>')
  // marks shared with the previous span stay open, so bold text containing a link stays one element
  let out = ''
  let stack = []
  for (const c of block.children || []) {
    const marks = (c.marks || []).filter((m) => m === 'strong' || m === 'em' || links[m])
    let keep = 0
    while (keep < stack.length && marks.includes(stack[keep])) keep++
    for (const m of stack.slice(keep).reverse()) out += close(m)
    stack = stack.slice(0, keep)
    for (const m of [...marks].reverse()) {
      if (stack.includes(m)) continue
      out += open(m)
      stack.push(m)
    }
    out += escText(c.text || '').replaceAll('\n', '<br>')
  }
  for (const m of stack.reverse()) out += close(m)
  return out
}

/** Portable Text -> the build's block objects (p, h2-h4, ul/ol, quote, img, button, qa, video). */
export function ptToBlocks(pt) {
  const out = []
  let list = null
  for (const b of pt || []) {
    const kind = b._type
    if (kind === 'block' && b.listItem) {
      const t = b.listItem === 'number' ? 'ol' : 'ul'
      if (!list || list.t !== t) {
        list = {t, items: []}
        out.push(list)
      }
      list.items.push(spans(b))
      continue
    }
    list = null
    if (kind === 'block') {
      const h = spans(b)
      const style = b.style || 'normal'
      if (!stripTags(h).trim()) continue
      if (['h2', 'h3', 'h4'].includes(style)) out.push({t: style, html: h, text: decodeText(stripTags(h))})
      else if (style === 'blockquote') out.push({t: 'quote', html: h})
      else out.push(...paragraphs(h).map((html) => ({t: 'p', html})))
    } else if (kind === 'image' && (b.url || b.localSrc || b.asset)) {
      // an imported photo keeps the site's own copy until an editor swaps the image
      const ref = b.ref ?? b.asset?._ref
      const src = b.localSrc && ref === b.localRef ? b.localSrc : (b.url || assetUrl(ref)) + IMG
      setAlt(src, b.alt)
      out.push({t: 'img', src, alt: b.alt || '', ...(b.link ? {href: b.link} : {})})
    } else if (kind === 'button' && b.href) {
      out.push({t: 'button', text: b.text || '', href: b.href})
    } else if (kind === 'faqItem' && b.question) {
      out.push({t: 'qa', q: b.question, a: ptToBlocks(b.answer)})
    } else if (kind === 'table' && b.rows?.length) {
      const rows = b.rows.map((r) => (r.cells || []).map((c) => escText(c || '').replaceAll('\n', '<br>')))
      out.push({t: 'table', rows, head: b.headerRow !== false, side: b.headerColumn !== false})
    } else if (kind === 'youtube' && b.url) {
      out.push({t: 'video', src: b.url})
    }
  }
  return out
}

/** A paragraph typed with blank lines (Enter twice in one block) becomes separate paragraphs,
 * and line breaks at its start or end are dropped; one line break inside it stays. */
function paragraphs(html) {
  const parts = html
    .split(/(?:\s*<br>\s*){2,}/)
    .map((p) => p.replace(/^(?:\s*<br>)+\s*|(?:\s*<br>)+\s*$/g, ''))
    .filter((p) => stripTags(p).trim())
  // don't split inside a link or bold text
  const balanced = (p) => ['a', 'strong', 'em'].every((t) => (p.match(new RegExp(`<${t}[ >]`, 'g')) || []).length === (p.match(new RegExp(`</${t}>`, 'g')) || []).length)
  return parts.length && parts.every(balanced) ? parts : [html]
}

const decodeText = (s) => s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')

/** The CDN address of an image asset, from its reference (image-<hash>-<w>x<h>-<ext>). */
export function assetUrl(ref) {
  const m = /^image-([a-f0-9]+-\d+x\d+)-(\w+)$/.exec(ref || '')
  return m ? `https://cdn.sanity.io/images/${PROJECT_ID}/${DATASET}/${m[1]}.${m[2]}` : null
}

/** A photo field: the site's own copy while the imported photo is unchanged, otherwise the CDN image. */
export function photoSrc(photo, size = IMG) {
  const ref = photo?.asset?._ref
  // the editor's description follows the image wherever it appears (lib/site/alt.js)
  if (photo?.localSrc && ref === photo.localRef) {
    setAlt(photo.localSrc, photo.alt)
    return photo.localSrc
  }
  const url = assetUrl(ref)
  if (url) setAlt(url, photo.alt)
  return url ? url + size : null
}

export function tel(phone) {
  const digits = (phone || '').replace(/\D/g, '')
  return digits.startsWith('0') ? 'tel:+61' + digits.slice(1) : 'tel:' + digits
}

export const plain = (pt) =>
  ptToBlocks(pt)
    .filter((b) => b.t === 'p')
    .map((b) => stripTags(b.html))
    .join(' ')
