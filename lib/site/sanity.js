// Editable content from Sanity, shaped like the build's local data.
//
// The build reads Sanity when SANITY_READ_TOKEN is set (as on Vercel) and must succeed then, so stale
// content is never published by accident. Without a token it falls back to the content in this repo.
import {createClient} from '@sanity/client'
import {e, escText, stripTags} from './util.js'

export const PROJECT_ID = '7kczfaut'
export const DATASET = 'production'
export const IMG = '?w=1600&fit=max&auto=format'

// rich text with image URLs resolved
const RT = '[]{..., _type == "image" => {..., "url": asset->url}}'
const QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "fees": *[_id == "feesPage"][0],
  "doctors": *[_type == "doctor"] | order(order asc) {..., "slug": slug.current, "photo": photo.asset->url, "thumb": videoThumbnail.asset->url, bio${RT}},
  "faqs": *[_type == "faq"] | order(order asc) {question, answer${RT}},
  "posts": *[_type == "post"] | order(publishedAt desc) {..., "slug": slug.current, "image": image.asset->url, body${RT}}
}`

export async function fetchContent() {
  const token = process.env.SANITY_READ_TOKEN
  if (!token) return null
  const client = createClient({projectId: PROJECT_ID, dataset: DATASET, apiVersion: '2024-01-01', token, useCdn: false, perspective: 'published'})
  return client.fetch(QUERY)
}

// ------------------------------------------------------------- rich text -> build blocks

function spans(block) {
  const links = Object.fromEntries((block.markDefs || []).filter((m) => m._type === 'link').map((m) => [m._key, m]))
  return (block.children || [])
    .map((c) => {
      let t = escText(c.text || '').replaceAll('\n', '<br>')
      for (const m of c.marks || []) {
        if (m === 'strong') t = `<strong>${t}</strong>`
        else if (m === 'em') t = `<em>${t}</em>`
        else if (links[m]) t = `<a href="${e(links[m].href || '')}">${t}</a>`
      }
      return t
    })
    .join('')
}

/** Portable Text -> the build's block objects (p, h2-h4, ul/ol, quote, img, video). */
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
      else out.push({t: 'p', html: h})
    } else if (kind === 'image' && b.url) {
      out.push({t: 'img', src: b.url + IMG, alt: b.alt || '', ...(b.link ? {href: b.link} : {})})
    } else if (kind === 'button' && b.href) {
      out.push({t: 'button', text: b.text || '', href: b.href})
    } else if (kind === 'youtube' && b.url) {
      out.push({t: 'video', src: b.url})
    }
  }
  return out
}

const decodeText = (s) => s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')

export function tel(phone) {
  const digits = (phone || '').replace(/\D/g, '')
  return digits.startsWith('0') ? 'tel:+61' + digits.slice(1) : 'tel:' + digits
}

export const plain = (pt) =>
  ptToBlocks(pt)
    .filter((b) => b.t === 'p')
    .map((b) => stripTags(b.html))
    .join(' ')
