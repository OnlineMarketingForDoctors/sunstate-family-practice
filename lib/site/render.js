// HTML building blocks shared by every generated page.
//
// Content comes from the live WordPress site (content/live.json) as a flat list of blocks.
// These helpers turn those blocks into the editorial section layouts of the design system.
import fs from 'node:fs'
import path from 'node:path'
import {e, stripTags, cpLen, Pool, cycle} from './util.js'

/** The site data in use for this build (set by the build before rendering). */
export let S = null
export function setSite(site) {
  S = site
}

const LIVE_RE = /^https?:\/\/(?:www\.)?sunstatefamilypractice\.com\.au(?!\/wp-content)(\/[^"\s]*)?/
// Old URLs the live site redirects (kept in step with vercel.json)
export const REDIRECTS = {
  '/mole-mapping-victoria-point/': '/total-body-mapping-victoria-point/',
  '/total-body-photography-victoria-point/': '/total-body-mapping-victoria-point/',
  '/total-body-mapping/': '/total-body-mapping-victoria-point/',
  '/skin-cancer-checks-update/': '/skin-checks/',
  '/skin-checks-redland-bay/': '/skin-checks/',
}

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
      const body = b.rows.map((r) => '<tr>' + r.map((c) => `<td>${fixLinks(c)}</td>`).join('') + '</tr>').join('')
      out.push(`<div class="table-wrap"><table class="prose-table">${body}</table></div>`)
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

export function bookButtons(light = true, bookLabel = 'Book online') {
  const ghost = light ? 'btn--glass' : 'btn--ghost'
  return (
    `<div class="hero__actions"><a class="btn btn--green btn--lg" href="${S.HOTDOC}" target="_blank" rel="noopener">${e(bookLabel)}</a>` +
    `<a class="btn ${ghost} btn--lg" href="${S.TEL}">Call ${S.PHONE}</a></div>`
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
      <li><a href="${S.HOTDOC}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm-2 8h14v10H5V10zm2 2v2h2v-2H7zm4 0v2h2v-2h-2z"/></svg><span><strong>Make an online booking</strong>No referral needed</span></a></li>
      <li><a href="${S.TEL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z"/></svg><span><strong>${S.PHONE}</strong>After hours: ${e(S.AFTER_HOURS)}</span></a></li>
      <li><a href="https://maps.google.com/?cid=17006677294030981847" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg><span><strong>${e(shortAddress())}</strong>Get directions</span></a></li>
      <li><a href="/fees/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.9V19h-2v-1.1c-1.6-.3-2.9-1.3-3-2.9h2c.1.8.9 1.4 2 1.4 1.3 0 2-.6 2-1.3 0-.8-.6-1.1-2.3-1.5-2-.5-3.4-1.2-3.4-3 0-1.4 1.1-2.4 2.7-2.7V6.8h2v1.1c1.5.3 2.5 1.4 2.6 2.7h-2c-.1-.7-.7-1.2-1.7-1.2-1.1 0-1.7.5-1.7 1.2s.6 1 2.3 1.4c2 .5 3.4 1.3 3.4 3.1 0 1.5-1.2 2.5-2.9 2.8z"/></svg><span><strong>Fees &amp; bulk billing</strong>Know the cost before you book</span></a></li>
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

/** Group blocks into [intro, [{title, blocks}]] using h2 (and stray h1) as section breaks. */
export function splitSections(blocks) {
  const intro = []
  const sections = []
  let cur = null
  for (const b of blocks) {
    if (b.t === 'h1' || b.t === 'h2') {
      let title = cleanText(b.text)
      const prev = cur ? cur.blocks : intro
      if (prev.length && ['h3', 'h4'].includes(prev[prev.length - 1].t) && cpLen(prev[prev.length - 1].text) < 60) {
        title = [cleanText(prev.pop().text), title]
      }
      cur = {title, blocks: []}
      sections.push(cur)
    } else if (cur === null) {
      intro.push(b)
    } else {
      cur.blocks.push(b)
    }
  }
  return [intro, sections]
}

export const titleText = (title) => (Array.isArray(title) ? title[1] : title)

export const pullImages = (blocks) => [blocks.filter((b) => b.t === 'img'), blocks.filter((b) => b.t !== 'img')]

export const stripBooking = (blocks) => blocks.filter((b) => !(b.t === 'button' && isBookingButton(b)))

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

export {Pool}

export function sectionSplit(title, body, image, sat, flip = false, tone = '') {
  const satHtml = sat ? `<figure class="ps-sat reveal-img">${img(sat)}</figure>` : ''
  return `
<section class="ps ps--split${flip ? ' ps--flip' : ''} ${tone}">
  <div class="wrap ps-split">
    <div class="ps-split__media">
      <figure class="ps-img reveal-img">${img(image)}</figure>
      ${satHtml}
    </div>
    <div class="ps-split__copy">
      ${h2(title)}
      ${body}
    </div>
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

export function sectionChecklist(title, leadHtml, listsHtml, afterHtml, image, tone = '') {
  return `
<section class="ps ps--check ${tone}">
  <div class="wrap ps-check">
    <div class="ps-check__copy">
      ${h2(title)}
      ${leadHtml}
    </div>
    <div class="ps-check__media">
      <figure class="ps-check__img reveal-img">${img(image)}</figure>
      <div class="ps-check__card">${listsHtml}</div>
    </div>
    <div class="ps-check__foot">
      ${afterHtml ? `<div class="ps-check__after">${afterHtml}</div>` : ''}
      ${bookButtons(false)}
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

/** Pick a layout for each h2 section from the shape of its content. */
export function autoSections(sections, pool, startFlip = false) {
  const out = []
  let flip = startFlip
  const tones = cycle(['', 'ps--mist'])
  let splitCount = 0
  for (const sec of sections) {
    const title = sec.title
    const [ownImgs, blocks] = pullImages(stripBooking(sec.blocks))
    const image = ownImgs.length ? ownImgs[0].src : pool.next()
    const [lead, groups] = h3Groups(blocks)
    const qas = blocks.filter((b) => b.t === 'qa')
    const steps = numberedSteps(blocks)
    const lists = blocks.filter((b) => b.t === 'ul')
    if (!blocks.length) continue
    if (qas.length) {
      const others = blocks.filter((b) => b.t !== 'qa')
      out.push(sectionFaq(title, prose(others), qas.map((q, i) => qaItem(q, i === 0)).join(''), '', image, pool.next()))
    } else if (steps) {
      const pre = blocks.slice(0, blocks.findIndex(isStepNumber))
      out.push(sectionSteps(title, prose(pre), steps.map((s) => [s.title, prose(s.blocks)]), image, tones()))
    } else if (groups.length === 2 && groups.every((g) => g[1].some((x) => x.t === 'ul'))) {
      out.push(sectionCompare(title, prose(lead), [groups[0][0], prose(groups[0][1])], [groups[1][0], prose(groups[1][1], true)], '', image))
    } else if (groups.length >= 3 && groups.every((g) => g[1].length <= 3)) {
      out.push(sectionCards(title, prose(lead), groups.map((g) => [g[0], prose(g[1])]), '', tones()))
    } else if (groups.length >= 2) {
      out.push(sectionCards(title, prose(lead), groups.map((g) => [g[0], prose(g[1])]), '', tones()))
    } else if (lists.length && lists.reduce((n, l) => n + l.items.length, 0) >= 4 && blocks.filter((b) => b.t === 'p').length <= 4) {
      const i = blocks.indexOf(lists[0])
      const before = blocks.slice(0, i)
      const after = blocks.slice(i).filter((b) => b.t !== 'ul')
      const listsHtml = lists.map((l) => prose([l], true)).join('')
      out.push(sectionChecklist(title, prose(before), listsHtml, prose(after), image, tones()))
    } else {
      splitCount += 1
      if (splitCount % 3 === 0) {
        out.push(sectionBand(title, prose(blocks), image, flip))
      } else {
        const sat = ownImgs.length > 1 ? ownImgs[1].src : splitCount % 2 ? pool.next() : null
        out.push(sectionSplit(title, prose(blocks), image, sat, flip, tones()))
      }
      flip = !flip
    }
  }
  return out.join('\n')
}

// ---------------------------------------------------------------- shared closing sections

export function relatedServices(current) {
  const cards = S.SERVICES.filter((s) => s.href !== current).slice(0, 6)
  const items = cards
    .map((s) => `<li class="rel"><a href="${s.href}">${img(s.img)}<span class="rel__body"><strong>${e(s.name)}</strong><span>${e(s.summary)}</span></span></a></li>`)
    .join('')
  return `
<section class="related" aria-labelledby="related-title">
  <div class="wrap">
    <div class="related__head">
      <h2 id="related-title" class="h2">More ways we can help</h2>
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

export function finalCta(title = 'Book your appointment', text = 'Book online or call our friendly reception team.', image = '/assets/img/family-beach.webp') {
  return `
<section class="final" aria-labelledby="final-title">
  <div class="final__bg" aria-hidden="true">${img(image)}</div>
  <div class="wrap final__inner final__inner--solo">
    <div class="final__card">
      <h2 id="final-title" class="h2">${e(title)}</h2>
      <p>${e(text)}</p>
      <div class="final__actions">
        <a class="btn btn--green btn--lg" href="${S.HOTDOC}" target="_blank" rel="noopener">Book online</a>
        <a class="btn btn--ghost btn--lg" href="${S.TEL}">Call ${S.PHONE}</a>
      </div>
      <div class="final__info">
        <div>
          <h3>Consulting hours</h3>
          <table class="hours" data-hours>${hoursRows()}</table>
          <p class="small">All by Appointment.</p>
        </div>
        <div>
          <h3>Location</h3>
          <p>${addressLines()}</p>
          <a class="textlink" href="https://maps.google.com/?cid=17006677294030981847" target="_blank" rel="noopener">Get directions</a>
        </div>
      </div>
    </div>
  </div>
</section>`
}

export function contactForm() {
  const opts = ['Search Engines (Google, Bing, Yahoo)', 'Social media (Facebook, Instagram, TikTok)', 'From a friend or family member',
    'From another doctor', 'Newsletter', 'Text message', 'Influencer', 'Radio (incl. podcasts)', 'AI chats (ChatGPT, Gemini, Perplexity)', 'Other']
  const options = opts.map((o) => `<option>${e(o)}</option>`).join('')
  return `
    <form class="contact__form" data-contact-form data-endpoint="" novalidate>
      <div class="field-row">
        <div class="field"><label for="cf-first">First name</label><input id="cf-first" name="first_name" type="text" autocomplete="given-name" required><p class="field__error" id="cf-first-err">Enter your first name.</p></div>
        <div class="field"><label for="cf-last">Last name</label><input id="cf-last" name="last_name" type="text" autocomplete="family-name" required><p class="field__error" id="cf-last-err">Enter your last name.</p></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required><p class="field__error" id="cf-email-err">Enter an email address like name@example.com.</p></div>
        <div class="field"><label for="cf-phone">Phone</label><input id="cf-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required><p class="field__error" id="cf-phone-err">Enter a phone number we can call you on.</p></div>
      </div>
      <div class="field"><label for="cf-message">Message</label><textarea id="cf-message" name="message" rows="5" required></textarea><p class="field__error" id="cf-message-err">Enter your question or message.</p></div>
      <div class="field"><label for="cf-source">How did you hear about us?</label><select id="cf-source" name="heard_about_us" required><option value="" selected disabled>Choose one</option>${options}</select><p class="field__error" id="cf-source-err">Choose how you heard about us.</p></div>
      <input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="contact__privacy">By sending this form you agree to us using your details to respond to your enquiry, in line with our <a href="/clinic-privacy-policy/">privacy policy</a>.</p>
      <button class="btn btn--green btn--lg contact__submit" type="submit">Send message</button>
      <div class="contact__status" role="status" aria-live="polite" data-form-status></div>
    </form>`
}

export function contactSection(title = 'Have a question? Send us a message') {
  return `
<section class="contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact__grid">
    <div class="contact__intro">
      <h2 id="contact-title" class="h2 h2--light">${e(title)}</h2>
      <p>Not ready to book, or just want to ask something first? Our reception team will get back to you during opening hours.</p>
      <ul class="contact__details">
        <li><span>Phone</span><a href="${S.TEL}">${S.PHONE}</a></li>
        <li><span>Email</span><a href="mailto:${S.EMAIL}">${S.EMAIL}</a></li>
        <li><span>Visit</span>${e(visitAddress())}</li>
      </ul>
      <p class="contact__urgent">This form is for general enquiries only. Please don’t include detailed medical information. For medical advice, book an appointment. In an emergency, call 000.</p>
    </div>
    ${contactForm()}
  </div>
</section>`
}
