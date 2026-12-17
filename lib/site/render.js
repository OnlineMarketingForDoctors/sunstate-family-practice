// HTML building blocks shared by every generated page.
//
// Content comes from the live WordPress site (content/live.json) as a flat list of blocks.
// These helpers turn those blocks into the editorial section layouts of the design system.
import fs from 'node:fs'
import path from 'node:path'
import {e, stripTags} from './util.js'
import {setDefaultAlt} from './alt.js'

/** The site data in use for this build (set by the build before rendering). */
export let S = null
export function setSite(site) {
  S = site
}

const LIVE_RE = /^https?:\/\/(?:www\.)?sunstatefamilypractice\.com\.au(?!\/wp-content)(\/[^"\s]*)?/
// old address -> new address, for links to this site; filled from Site settings > Redirects (lib/site/redirects.js)
export const REDIRECTS = {}

const DOCS = path.join(process.cwd(), 'public', 'assets', 'docs')

export function localHref(href) {
  if (!href) return href
  href = href.replaceAll('​', '').replaceAll('%e2%80%8b', '').replaceAll('%E2%80%8B', '')
  if (href.includes('/wp-content/uploads/')) {
    const name = href.slice(href.lastIndexOf('/') + 1)
    if (fs.existsSync(path.join(DOCS, name))) return '/assets/docs/' + name
  }
  const m = LIVE_RE.exec(href)
  if (m) {
    let p = m[1] || '/'
    const last = p.split('/').pop()
    if (!p.endsWith('/') && !last.includes('.') && !p.includes('#') && !p.includes('?')) p += '/'
    return REDIRECTS[p] ?? p
  }
  if (href.startsWith('/')) return REDIRECTS[href] ?? href
  if (href.startsWith('tel:')) {
    if (href.replace(/\D/g, '').endsWith('32077744')) return S.TEL
  }
  return href
}

export function fixLinks(h) {
  h = h.replace(/<a href="([^"]*)">/g, (_, raw) => {
    // hrefs may arrive already escaped (Sanity rich text) or raw (the live site's HTML): escape exactly once
    const href = localHref(raw.replaceAll('&amp;', '&'))
    const ext = href.startsWith('http') && !href.includes('sunstatefamilypractice.com.au/wp-content')
    const pdf = href.toLowerCase().endsWith('.pdf')
    return `<a href="${e(href)}"${ext || pdf ? ' target="_blank" rel="noopener"' : ''}>`
  })
  return h.replaceAll('​', '').replaceAll('&nbsp;', ' ')
}

export const cleanText = (s) => (s || '').replaceAll('​', '').trim()

// the clinic address from Site settings, laid out as each section shows it
const addressParts = () => (S.ADDRESS || '').split(', ')
/** '127 Link Road<br>Victoria Point, QLD 4165' */
export const addressLines = () => e(addressParts()[0]) + '<br>' + e(addressParts().slice(1).join(', '))
/** '127 Link Road, Victoria Point QLD 4165' */
export const visitAddress = () => (S.ADDRESS || '').replace(/, (QLD|NSW|VIC|SA|WA|TAS|NT|ACT) /, ' $1 ')
/** '127 Link Road, Victoria Point' */
export const shortAddress = () => addressParts().slice(0, 2).join(', ')

export function ytId(url) {
  const m = /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(url || '')
  return m ? m[1] : null
}

export function img(src, alt = '', cls = '', lazy = true, w = null, h = null) {
  const dims = w && h ? ` width="${w}" height="${h}"` : ''
  return `<img src="${e(src)}" alt="${e(alt)}"${dims}${lazy ? ' loading="lazy"' : ''}${cls ? ` class="${cls}"` : ''}>`
}

export function isBookingButton(b) {
  const href = b.href || ''
  return href.includes('make-an-appointment') || href.startsWith('tel:') || href.includes('hotdoc')
}

/** Render a run of blocks as flowing text. */
export function prose(blocks, light = false) {
  const out = []
  const tick = light ? 'ticks ticks--light' : 'ticks'
  let prev = null
  for (const b of blocks) {
    const t = b.t
    // the live posts sometimes repeat an image straight after itself
    if (t === 'img' && prev && prev.t === 'img' && prev.src === b.src) continue
    prev = b
    if (t === 'p') {
      const h = fixLinks(b.html)
      if (h.trim()) out.push(`<p>${h}</p>`)
    } else if (['h3', 'h4', 'h5', 'h6'].includes(t)) {
      const tag = t === 'h3' ? 'h3' : 'h4'
      out.push(`<${tag}>${fixLinks(b.html)}</${tag}>`)
    } else if (t === 'ul') {
      out.push(`<ul class="${tick}">` + b.items.map((i) => `<li>${fixLinks(i)}</li>`).join('') + '</ul>')
    } else if (t === 'ol') {
      out.push('<ol class="numlist">' + b.items.map((i) => `<li>${fixLinks(i)}</li>`).join('') + '</ol>')
    } else if (t === 'img') {
      const pic = img(b.src, b.alt || '')
      out.push(`<figure class="prose-img">${b.href ? fixLinks(`<a href="${e(b.href)}">`) + pic + '</a>' : pic}</figure>`)
    } else if (t === 'qa') {
      out.push(qaItem(b))
    } else if (t === 'table') {
      out.push(proseTable(b))
    } else if (t === 'video') {
      const vid = ytId(b.src)
      if (vid) out.push(videoCard(vid, 'Watch the video'))
    } else if (t === 'button') {
      if (!isBookingButton(b)) out.push(`<p><a class="textlink" href="${e(localHref(b.href))}">${e(cleanText(b.text))}</a></p>`)
    } else if (t === 'quote') {
      out.push(`<blockquote>${fixLinks(b.html)}</blockquote>`)
    }
  }
  return out.join('\n')
}

/** A table from rich text: an optional header row and a first column of row labels. On phones each row becomes
 * a card, its cells labelled with the header row's text (data-label). */
function proseTable(b) {
  const head = b.head ? b.rows[0] : null
  const rows = head ? b.rows.slice(1) : b.rows
  const label = (i) => (head && head[i] ? ` data-label="${e(stripTags(head[i]))}"` : '')
  const cell = (c, i) => (b.side && i === 0 ? `<th scope="row">${fixLinks(c)}</th>` : `<td${label(i)}>${fixLinks(c)}</td>`)
  const thead = head ? '<thead><tr>' + head.map((c) => `<th scope="col">${fixLinks(c)}</th>`).join('') + '</tr></thead>' : ''
  const body = '<tbody>' + rows.map((r) => '<tr>' + r.map(cell).join('') + '</tr>').join('') + '</tbody>'
  const cls = ['prose-table', head ? 'prose-table--head' : '', b.side ? 'prose-table--side' : ''].filter(Boolean).join(' ')
  return `<div class="table-wrap"><table class="${cls}">${thead}${body}</table></div>`
}

export function qaItem(b, open = false) {
  return `<details${open ? ' open' : ''}><summary>${e(cleanText(b.q))}</summary>` + `<div class="acc__body">${prose(b.a)}</div></details>`
}

const DAY_NUM = {sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6}

/** 'Mon to Thurs' -> '1,2,3,4', so the script can highlight today's row. */
export function dayNumbers(label) {
  let found = [...label.toLowerCase().matchAll(/(sun|mon|tue|wed|thu|fri|sat)/g)].map((m) => DAY_NUM[m[1]])
  if (found.length === 2 && /\bto\b|–|-/.test(label)) {
    const [a, b] = found
    const range = (x, y) => Array.from({length: y - x}, (_, i) => x + i)
    found = a <= b ? range(a, b + 1) : [...range(a, 7), ...range(0, b + 1)]
  }
  return found.join(',')
}

export const hoursRows = () => S.HOURS.map(([d, t]) => `<tr data-days="${dayNumbers(d)}"><th scope="row">${e(d)}</th><td>${e(t)}</td></tr>`).join('')

/** A thumbnail button that opens the video in the lightbox. A branded thumbnail already carries the name, so it drops the label. */
export function videoCard(vid, label, thumb = null) {
  const pic = thumb || `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`
  setDefaultAlt(pic, `Video: ${stripTags(label)}`)
  const tag = !thumb ? `<span class="vcard__label">${e(label)}</span>` : `<span class="sr-only">${e(label)}</span>`
  return (
    `<button class="vcard${thumb ? ' vcard--branded' : ''}" type="button" data-lightbox-open data-video-id="${vid}" aria-haspopup="dialog">` +
    `<img src="${e(pic)}" alt="" loading="lazy">` +
    `<span class="vcard__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>` +
    `${tag}</button>`
  )
}

export function crumbs(items) {
  const parts = ['<a href="/">Home</a>']
  for (const [label, href] of items) {
    parts.push('<span aria-hidden="true">/</span>')
    parts.push(href ? `<a href="${href}">${e(label)}</a>` : `<span aria-current="page">${e(label)}</span>`)
  }
  return '<nav class="crumbs" aria-label="Breadcrumb">' + parts.join('') + '</nav>'
}

export function bookButtons(light = true, bookLabel = S.HEADER.bookOnline) {
  const ghost = light ? 'btn--glass' : 'btn--ghost'
  return (
    `<div class="hero__actions"><a class="btn btn--green btn--lg" href="${S.HOTDOC}" target="_blank" rel="noopener">${e(bookLabel)}</a>` +
    `<a class="btn ${ghost} btn--lg" href="${S.TEL}">${callText()}</a></div>`
  )
}

/** Full-bleed photo hero with breadcrumb, an optional pill, H1, lead and booking buttons.
 *  Nothing is layered over the photo, so the people in it stay visible. */
export function pageHero(title, leadHtml, bg, trail, {chip = null, kicker = null, variant = ''} = {}) {
  const pill = chip ? `<p class="hero__welcome"><span class="pulse-dot" aria-hidden="true"></span>${e(chip)}</p>` : ''
  const k = kicker ? `<p class="phero__kicker">${e(kicker)}</p>` : ''
  return `
<section class="phero${bg.includes('/hero-') ? ' phero--right' : ''} ${variant}">
  <div class="phero__bg" aria-hidden="true">${img(bg, '', '', false)}</div>
  <div class="wrap phero__inner">
    <div class="phero__copy">
      ${crumbs(trail)}
      ${pill}
      ${k}
      <h1 class="phero__title">${e(title)}</h1>
      <div class="phero__lead">${leadHtml}</div>
      ${bookButtons()}
    </div>
  </div>
</section>`
}

export function quickBar() {
  return `
<div class="quick quick--page">
  <div class="wrap">
    <ul class="quick__bar">
      <li><a href="${S.HOTDOC}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm-2 8h14v10H5V10zm2 2v2h2v-2H7zm4 0v2h2v-2h-2z"/></svg><span><strong>${e(S.QUICK.bookingTitle)}</strong>${e(S.QUICK.bookingText)}</span></a></li>
      <li><a href="${S.TEL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z"/></svg><span><strong>${S.PHONE}</strong>${e(S.QUICK.afterHoursLabel)} ${e(S.AFTER_HOURS)}</span></a></li>
      <li><a href="${e(S.MAP.link)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg><span><strong>${e(shortAddress())}</strong>${e(S.QUICK.directionsText)}</span></a></li>
      <li><a href="${e(S.QUICK.feesHref)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.9V19h-2v-1.1c-1.6-.3-2.9-1.3-3-2.9h2c.1.8.9 1.4 2 1.4 1.3 0 2-.6 2-1.3 0-.8-.6-1.1-2.3-1.5-2-.5-3.4-1.2-3.4-3 0-1.4 1.1-2.4 2.7-2.7V6.8h2v1.1c1.5.3 2.5 1.4 2.6 2.7h-2c-.1-.7-.7-1.2-1.7-1.2-1.1 0-1.7.5-1.7 1.2s.6 1 2.3 1.4c2 .5 3.4 1.3 3.4 3.1 0 1.5-1.2 2.5-2.9 2.8z"/></svg><span><strong>${e(S.QUICK.feesTitle)}</strong>${e(S.QUICK.feesText)}</span></a></li>
    </ul>
  </div>
</div>`
}

// ---------------------------------------------------------------- sections

/** Section heading; title may be [kicker, heading] when the live page put a short line above it. */
export function h2(title, cls = 'h2') {
  if (Array.isArray(title)) return `<p class="ps-kicker">${e(title[0])}</p><h2 class="${cls}">${e(title[1])}</h2>`
  return `<h2 class="${cls}">${e(title)}</h2>`
}

/** Split blocks into [leadBlocks, [[h3Text, blocks], ...]]. */
export function h3Groups(blocks) {
  const lead = []
  const groups = []
  let cur = null
  for (const b of blocks) {
    if (b.t === 'h3') {
      cur = [cleanText(b.text), []]
      groups.push(cur)
    } else if (cur === null) {
      lead.push(b)
    } else {
      cur[1].push(b)
    }
  }
  return [lead, groups]
}

const isStepNumber = (b) => b.t === 'p' && /^\d$/.test(stripTags(b.html).trim())

/** Detect the live site's '1' / heading / text step pattern. */
export function numberedSteps(blocks) {
  const steps = []
  let cur = null
  for (const b of blocks) {
    if (isStepNumber(b)) {
      cur = {title: null, blocks: []}
      steps.push(cur)
    } else if (cur !== null) {
      if (b.t === 'h3' && cur.title === null) cur.title = cleanText(b.text)
      else cur.blocks.push(b)
    }
  }
  return steps.length >= 2 ? steps : null
}

export function sectionSplit(title, body, image, sat, flip = false, tone = '', caption = '', doctor = null, buttons = false) {
  const satHtml = sat ? `<figure class="ps-sat reveal-img">${img(sat)}</figure>` : ''
  // a doctor's card (as on the Doctors page) with the caption in place of their interests; or else, with a caption,
  // the photo small, as a portrait, with the caption under it
  const card = (d) => `<ul class="team team--one"><li class="mate"><a class="mate__link" href="${d.href}">${img(d.img, '')}<div><h3>${e(d.name)}</h3>` +
    `${d.quals ? `<p class="mate__quals">${e(d.quals)}</p>` : ''}<p>${caption ? stripTags(caption).trim() : e(d.interest)}</p>${d.days ? `<p class="mate__days">${e(d.days)}</p>` : ''}</div></a></li></ul>`
  const media = doctor
    ? card(doctor)
    : caption
    ? `<figure class="ps-portrait reveal-img">${img(image)}</figure><div class="ps-portrait__caption">${caption}</div>`
    : `<figure class="ps-img reveal-img">${img(image)}</figure>
      ${satHtml}`
  return `
<section class="ps ps--split${flip ? ' ps--flip' : ''}${caption || doctor ? ' ps--portrait' : ''} ${tone}">
  <div class="wrap ps-split">
    <div class="ps-split__media">
      ${media}
    </div>
    <div class="ps-split__copy">
      ${h2(title)}
      ${body}
      ${buttons ? bookButtons(false) : ''}
    </div>
  </div>
</section>`
}

/** A heading and text across the page, with no photo: for long text and tables.
 *  Without a heading it continues the section above it (no gap above). */
export function sectionText(title, body, tone = '', buttons = false) {
  return `
<section class="ps ps--text ${tone}${title ? '' : ' ps--cont'}">
  <div class="wrap ps-text">
    ${title ? h2(title) : ''}
    <div class="prose ps-text__body">${body}</div>
    ${buttons ? bookButtons(false) : ''}
  </div>
</section>`
}

export function sectionBand(title, body, image, right = false) {
  return `
<section class="ps ps--band${right ? ' ps--band-right' : ''}">
  <div class="ps-band__bg" aria-hidden="true">${img(image)}</div>
  <div class="wrap">
    <div class="ps-band__card">
      ${h2(title)}
      ${body}
    </div>
  </div>
</section>`
}

export function sectionChecklist(title, leadHtml, listsHtml, afterHtml, image, tone = '', buttons = true) {
  // without a photo the card sits on its own beside the heading
  return `
<section class="ps ps--check ${tone}${image ? '' : ' ps--check-plain'}">
  <div class="wrap ps-check">
    <div class="ps-check__copy">
      ${h2(title)}
      ${leadHtml}
    </div>
    <div class="ps-check__media">
      ${image ? `<figure class="ps-check__img reveal-img">${img(image)}</figure>` : ''}
      <div class="ps-check__card">${listsHtml}</div>
    </div>
    <div class="ps-check__foot">
      ${afterHtml ? `<div class="ps-check__after">${afterHtml}</div>` : ''}
      ${buttons ? bookButtons(false) : ''}
    </div>
  </div>
</section>`
}

export function sectionCards(title, leadHtml, cards, afterHtml = '', tone = 'ps--mist', images = null) {
  const items = cards.map(([h, body], i) => {
    const pic = images && i < images.length && images[i] ? `<figure class="pcard__img">${img(images[i])}</figure>` : ''
    return `<article class="pcard">${pic}<div class="pcard__body"><h3>${e(h)}</h3>${body}</div></article>`
  })
  const cols = cards.length === 2 || cards.length === 4 ? 'pcards--2' : ''
  return `
<section class="ps ps--cards ${tone}">
  <div class="wrap">
    <div class="ps-head">
      ${h2(title)}
      ${leadHtml ? `<div class="ps-head__lead">${leadHtml}</div>` : ''}
    </div>
    <div class="pcards ${cols}">${items.join('')}</div>
    ${afterHtml ? `<div class="ps-after">${afterHtml}</div>` : ''}
  </div>
</section>`
}

export function sectionCompare(title, leadHtml, [ha, ba], [hb, bb], afterHtml = '', image = null) {
  return `
<section class="ps ps--compare">
  <div class="wrap">
    <div class="ps-head ps-head--center">
      ${h2(title)}
      ${leadHtml ? `<div class="ps-head__lead">${leadHtml}</div>` : ''}
    </div>
    <div class="pcompare">
      <article class="pcompare__card"><h3>${e(ha)}</h3>${ba}</article>
      ${image ? `<figure class="pcompare__img reveal-img">${img(image)}</figure>` : ''}
      <article class="pcompare__card pcompare__card--plum"><h3>${e(hb)}</h3>${bb}</article>
    </div>
    ${afterHtml ? `<div class="ps-after ps-after--center">${afterHtml}</div>` : ''}
  </div>
</section>`
}

export function sectionSteps(title, leadHtml, steps, image = null, tone = 'ps--mist') {
  const lis = steps
    .map((s, i) => `<li class="pstep"><span class="pstep__n">${i + 1}</span><div>${s[0] ? `<h3>${e(s[0])}</h3>` : ''}${s[1]}</div></li>`)
    .join('')
  const media = image ? `<figure class="psteps__img reveal-img">${img(image)}</figure>` : ''
  return `
<section class="ps ps--steps ${tone}">
  <div class="wrap psteps">
    <div class="psteps__head">
      ${h2(title)}
      ${leadHtml}
      ${media}
    </div>
    <ol class="psteps__list">${lis}</ol>
  </div>
</section>`
}

export function sectionFaq(title, leadHtml, qasHtml, afterHtml, imgA, imgB, sid = '') {
  return `
<section class="faq ps"${sid ? ` id="${sid}"` : ''}>
  <div class="wrap faq__grid">
    <div class="faq__list">
      ${h2(title)}
      ${leadHtml}
      ${qasHtml}
      ${afterHtml}
    </div>
    <div class="faq__media" aria-hidden="true">
      <img class="faq__img faq__img--a" src="${imgA}" alt="" loading="lazy">
      <img class="faq__img faq__img--b" src="${imgB}" alt="" loading="lazy">
    </div>
  </div>
</section>`
}

// ---------------------------------------------------------------- shared closing sections

/** Cards for other services: the ones picked (with their own text, which can hold links) or else the first six. */
export function relatedServices(current, {heading = '', picks = []} = {}) {
  const chosen = picks.map((x) => ({svc: S.SERVICES.find((s) => s.href === x.service), html: x.html, title: x.title})).filter((x) => x.svc)
  const items = chosen.length
    // the card's text can hold links, so the title link covers the card instead of wrapping it
    ? chosen.map(({svc: s, html, title}) => `<li class="rel rel--text"><div class="rel__card">${img(s.img)}<span class="rel__body"><strong><a class="rel__link" href="${s.href}">${e(title || s.name)}</a></strong><span>${html || e(s.summary)}</span></span></div></li>`).join('')
    : S.SERVICES.filter((s) => s.href !== current).slice(0, 6)
      .map((s) => `<li class="rel"><a href="${s.href}">${img(s.img)}<span class="rel__body"><strong>${e(s.name)}</strong><span>${e(s.summary)}</span></span></a></li>`)
      .join('')
  return `
<section class="related" aria-labelledby="related-title">
  <div class="wrap">
    <div class="related__head">
      <h2 id="related-title" class="h2">${e(heading || 'More ways we can help')}</h2>
      <div class="rail-ctrl">
        <button class="rail-btn" type="button" data-rail-prev="related" aria-label="Previous service"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
        <button class="rail-btn" type="button" data-rail-next="related" aria-label="Next service"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
        <span class="rail-progress" aria-hidden="true"><span data-rail-bar="related"></span></span>
      </div>
    </div>
    <ul class="related__rail" data-rail="related">${items}</ul>
  </div>
</section>`
}

export function doctorsRail(title = 'Meet our doctors', lead = 'An experienced and caring team of doctors who put your health and wellbeing first.', doctors = null) {
  const docs = doctors || S.DOCTORS
  const items = docs
    .map(
      (d) =>
        `<li class="mate"><a class="mate__link" href="${d.href}">${img(d.img)}<div><h3>${e(d.name)}</h3><p>${e(d.interest)}</p>${d.days ? `<p class="mate__days">${e(d.days)}</p>` : ''}</div></a></li>`,
    )
    .join('')
  return `
<section class="drail ps ps--mist" aria-labelledby="drail-title">
  <div class="wrap">
    <div class="related__head">
      <div>
        <h2 id="drail-title" class="h2">${e(title)}</h2>
        <p class="ps-head__lead">${e(lead)}</p>
      </div>
      <div class="rail-ctrl">
        <button class="rail-btn" type="button" data-rail-prev="docs" aria-label="Previous doctor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
        <button class="rail-btn" type="button" data-rail-next="docs" aria-label="Next doctor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
        <span class="rail-progress" aria-hidden="true"><span data-rail-bar="docs"></span></span>
      </div>
    </div>
    <ul class="drail__rail" data-rail="docs">${items}</ul>
  </div>
</section>`
}

export function finalCta(title = S.CTA.heading, text = S.CTA.text, image = S.CTA.image) {
  return `
<section class="final" aria-labelledby="final-title">
  <div class="final__bg" aria-hidden="true">${img(image)}</div>
  <div class="wrap final__inner final__inner--solo">
    <div class="final__card">
      <h2 id="final-title" class="h2">${e(title)}</h2>
      <p>${e(text)}</p>
      <div class="final__actions">
        <a class="btn btn--green btn--lg" href="${S.HOTDOC}" target="_blank" rel="noopener">${e(S.HEADER.bookOnline)}</a>
        <a class="btn btn--ghost btn--lg" href="${S.TEL}">${callText()}</a>
      </div>
      <div class="final__info">
        <div>
          <h3>${e(S.CTA.hoursTitle)}</h3>
          <table class="hours" data-hours>${hoursRows()}</table>
          <p class="small">${e(S.CTA.hoursNote)}</p>
        </div>
        <div>
          <h3>${e(S.CTA.locationTitle)}</h3>
          <p>${addressLines()}</p>
          <a class="textlink" href="${e(S.MAP.link)}" target="_blank" rel="noopener">${e(S.CTA.directionsLabel)}</a>
        </div>
      </div>
    </div>
  </div>
</section>`
}

/** "Call (07) 3207 7744": the header's word before the phone number, then the number. */
export const callText = () => `${e(S.HEADER.callPrefix)} ${S.PHONE}`

/** The phone, email and address list beside the contact form. */
export const contactDetails = (esc = e) => `<ul class="contact__details">
        <li><span>${e(S.FORM.phoneLabel)}</span><a href="${S.TEL}">${S.PHONE}</a></li>
        <li><span>${e(S.FORM.emailLabel)}</span><a href="mailto:${S.EMAIL}">${S.EMAIL}</a></li>
        <li><span>${e(S.FORM.visitLabel)}</span>${esc(visitAddress())}</li>
      </ul>`

/**
 * The contact form: a LeadConnector form, resized to fit by its script (EMBED_SCRIPT). It loads when it comes near the
 * screen: the iframe's address is in data-src, and /assets/main.js sets it and then loads the script. (Native
 * loading="lazy" doesn't work here: the script reworks the iframe before it loads, and Chrome then never loads it.)
 */
export function contactForm() {
  const id = e(S.FORM.embedId)
  return `
    <div class="contact__embed"><iframe data-src="https://api.leadconnectorhq.com/widget/form/${id}" data-embed-script="${EMBED_SCRIPT}" loading="eager" style="width:100%;height:${Number(S.FORM.embedHeight) || 628}px;border:none;border-radius:0" id="inline-${id}" data-layout="{'id':'INLINE'}" data-trigger-type="alwaysShow" data-trigger-value="" data-activation-type="alwaysActivated" data-activation-value="" data-deactivation-type="neverDeactivate" data-deactivation-value="" data-form-name="${e(S.FORM.embedName)}" data-height="${Number(S.FORM.embedHeight) || 628}" data-layout-iframe-id="inline-${id}" data-form-id="${id}" data-cookie-consent="true" data-cookie-consent-provider="auto" title="${e(S.FORM.embedName)}"></iframe><noscript><iframe src="https://api.leadconnectorhq.com/widget/form/${id}" style="width:100%;height:${Number(S.FORM.embedHeight) || 628}px;border:none" title="${e(S.FORM.embedName)}"></iframe></noscript></div>`
}

/** The script that sizes the contact form to its content; /assets/main.js loads it with the form (see contactForm). */
export const EMBED_SCRIPT = 'https://link.msgsndr.com/js/form_embed.js'

export function contactSection(title = S.FORM.heading) {
  return `
<section class="contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact__grid">
    <div class="contact__intro">
      <h2 id="contact-title" class="h2 h2--light">${e(title)}</h2>
      <p>${e(S.FORM.intro)}</p>
      ${contactDetails()}
      <p class="contact__urgent">${e(S.FORM.note)}</p>
    </div>
    ${contactForm()}
  </div>
</section>`
}
