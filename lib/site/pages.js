// Build every page of the site.
//
// Content comes from content/live.json (extracted from the live WordPress site) and content/handmade.json
// (metadata for the hand-built homepage and fees page), or from Sanity when SANITY_READ_TOKEN is set.
// Each page keeps the live site's URL path (for example /about-us/) so existing links and rankings carry over.
import fs from 'node:fs'
import path from 'node:path'
import {minifyHtml} from './minify.js'
import {e, escText, unescape, stripTags, cpLen, cpSlice, stripChars, collapseBlankLines} from './util.js'
import {baseSite} from './sitedata.js'
import {fetchContent, ptToBlocks, tel, plain, IMG, photoSrc} from './sanity.js'
import {feesMain} from './templates.js'
import {S, setSite, bookButtons, cleanText, crumbs, fixLinks, doctorsRail, finalCta, img, prose, videoCard, ytId} from './render.js'
import {renderSections} from './sections.js'
import {pageSchema, faqItem} from './schema.js'
import {fillAlts, setDefaultAlt, loadAltFile} from './alt.js'
import {llmsTxt} from './llms.js'
import {externalLinks} from './links.js'
import {responsiveImages, lazyLoad, shareImage} from './images.js'
import {setEditorRedirects, isRedirected, redirectLinks} from './redirects.js'

const ROOT = process.cwd()
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', name), 'utf8'))

// wrappers whose photo is decorative and can be swapped when the page already shows it
const SLOTS = ['ps-img', 'ps-sat', 'stmt__img', 'stmt__sat', 'ps-check__img', 'pcompare__img', 'ps-band__bg',
  'psteps__img', 'faq__img', 'local__bg', 'local__sat', 'final__bg']
// general clinic photos used when a page's own pool runs out
const SPARE = ['/assets/img/patient-consult.webp', '/assets/img/visit-nurse.webp', '/assets/img/clinic-hallway.webp',
  '/assets/img/reception.webp', '/assets/img/hands.webp', '/assets/img/visit-frontdesk.webp',
  '/assets/img/family-generations.webp', '/assets/img/team.webp', '/assets/img/reception-question.webp',
  '/assets/img/family-beach.webp', '/assets/img/jetty-victoria-point.webp', '/assets/img/life-midlife.webp',
  '/assets/img/life-older.webp', '/assets/img/life-child.webp', '/assets/img/sun-safe-flatlay.webp']

/** Give every decorative photo slot a picture the page doesn't already show. */
function dedupeImages(main, pool = []) {
  const tags = []
  for (const m of main.matchAll(/<img\b[^>]*?\bsrc="(\/assets\/img\/[^"]+)"/dg)) {
    const [start1] = m.indices[1]
    const ctx = main.slice(Math.max(0, m.index - 160), m.index + m[0].length)
    const cls = [...ctx.matchAll(/class="([^"]*)"/g)].map((x) => x[1])
    const slot = cls.length > 0 && cls[cls.length - 1].split(/\s+/).some((c) => SLOTS.includes(c))
    tags.push([start1, start1 + m[1].length, m[1], slot])
  }
  const srcs = tags.map((t) => t[2])
  const keep = {}
  tags.forEach(([, , src, slot], i) => {
    if (!(src in keep) || (tags[keep[src]][3] && !slot)) keep[src] = i
  })
  const spare = [...pool, ...SPARE].filter((i) => !srcs.includes(i))
  for (let i = tags.length - 1; i >= 0; i--) {
    const [a, b, src, slot] = tags[i]
    if (slot && keep[src] !== i && spare.length) main = main.slice(0, a) + spare.shift() + main.slice(b)
  }
  return main
}

// section headings in sentence case (service names such as Total Body Mapping keep their capitals);
// page titles, article titles and people's names are left as written
const HEADING_CASE = {
  'A Clear Baseline': 'A clear baseline',
  'A Plan You Understand': 'A plan you understand',
  'After Hours': 'After hours',
  'Before You Come In': 'Before you come in',
  'Book Your Mole Mapping Appointment': 'Book your Mole Mapping appointment',
  'Context in Your Notes': 'Context in your notes',
  'Fees & Billing Arrangements': 'Fees & billing arrangements',
  'Fees and Rebates': 'Fees and rebates',
  'Frequently Asked Questions': 'Frequently asked questions',
  'GP Consultation Fees': 'GP consultation fees',
  'Home Visits': 'Home visits',
  'Image Capture': 'Image capture',
  'Long Standard Appointments': 'Long standard appointments',
  'Our Doctors': 'Our doctors',
  'Our Mission': 'Our mission',
  'Our Services': 'Our services',
  'Our Values': 'Our values',
  'Our Vision': 'Our vision',
  'Patient Feedback 2023': 'Patient feedback 2023',
  'Payment & Cancellations': 'Payment & cancellations',
  'Phone Photos': 'Phone photos',
  'Proudly providing Medical Services to Victoria Point, QLD': 'Proudly providing medical services to Victoria Point, QLD',
  'RACGP GP Registrar Training Practice': 'RACGP GP registrar training practice',
  'Ready to Get Started?': 'Ready to get started?',
  'Secure Storage': 'Secure storage',
  'Skin Cancer Detection Consultation Fees': 'Skin cancer detection consultation fees',
  'Skin Check': 'Skin check',
  'Skin Check or Total Body Mapping?': 'Skin check or Total Body Mapping?',
  'TBM Images': 'TBM images',
  'Taxi/ Ride-share': 'Taxi/rideshare',
  'Taxi/ Rideshare': 'Taxi/rideshare',
  'Total Body Mapping (Mole Mapping) Fees': 'Total Body Mapping (Mole Mapping) fees',
  'VR GP Position – Full time/Part time': 'VR GP position – full time/part time',
  'What You Get With Mole Mapping & Total Body Photography': 'What you get with Mole Mapping & Total Body Photography',
  "What's Involved in a Mole Mapping Appointment": "What's involved in a Mole Mapping appointment",
  'Who Is Bulk Billed?': 'Who is bulk billed?',
  "Why Mole Mapping & Total Body Photography Help Detect Change Early (and Why Phone Photos Don't)": "Why Mole Mapping & Total Body Photography help detect change early (and why phone photos don't)",
  'Why People Choose Mole Mapping & Advanced Total Body Photography': 'Why people choose Mole Mapping & Advanced Total Body Photography',
  'Your Plan': 'Your plan',
  'Your Rights': 'Your rights',
}

function headingCase(html) {
  return html.replace(/<(h[2-4])([^>]*)>([\s\S]*?)<\/\1>/g, (whole, tag, attrs, inner) => {
    const plainText = unescape(stripTags(inner)).replace(/\s+/g, ' ').trim()
    const next = HEADING_CASE[plainText]
    if (!next || inner.includes('<')) return whole
    return `<${tag}${attrs}>${escText(next)}</${tag}>`
  })
}

// ---------------------------------------------------------------- build state

let CONTENT = null
let HANDMADE = null
let FEES = null
let HOME = null
let PAGES = null

function titleOf(p, fallback) {
  const t = CONTENT.get(p)?.title || fallback
  return t.includes('&amp;') ? t : t.replaceAll('&', '&amp;')
}

function sectionOf(p) {
  let section = p !== '/' ? '/' + p.replace(/^\/+|\/+$/g, '').split('/')[0] + '/' : '/'
  for (const item of S.NAV) {
    const hrefs = [item.href, ...(item.children || []).flatMap((c) => [c.href, ...(c.children || []).map((g) => g.href)])]
    if (hrefs.includes(section) || hrefs.includes(p)) {
      section = item.href
      break
    }
  }
  return section
}

/** Store a finished page: its main content (as the original template produced it) and its metadata. */
function write(p, {body, title, description, schema = {}, preload = null, currentSection = null, imgPool = [], template = 'page', noindex = false}) {
  const block = template === 'page' ? '\n' + body + '\n' : body
  let main = collapseBlankLines('<main id="main">\n' + block + '\n</main>')
  main = headingCase(main)
  if (template === 'page') main = dedupeImages(main, imgPool)
  main = externalLinks(responsiveImages(lazyLoad(fillAlts(redirectLinks(main)))))
  PAGES.set(p, {
    path: p,
    // minified (lib/site/minify.js): the page's HTML and Next's inline copy of it are smaller
    main: minifyHtml(main.slice('<main id="main">'.length, -'</main>'.length)),
    // titles and descriptions are stored escaped, as they appear in the page source
    title: unescape(title || ''),
    description: unescape(description || ''),
    // structured data, built from the finished page (lib/site/schema.js); the 404 page has none
    jsonld: p === '/404/' ? null : pageSchema({path: p, title: unescape(title || ''), description: unescape(description || ''), main, ...schema}),
    preload: preloadOf(main, preload),
    // the image shown when the page is shared on social media (og:image)
    // (the homepage's hero is a video; it shares the clinic's reception photo)
    image: p === '/' ? shareImage(main, '/assets/img/reception.webp') : shareImage(main, preload, schema.image),
    kind: schema.kind || 'page',
    section: currentSection || sectionOf(p),
    // kept out of search results whatever the site-wide setting (the page's "Hide from search engines" in Sanity)
    noindex: Boolean(noindex),
  })
}

// the hero photo to preload, with the same srcset and sizes as its <img> so the browser fetches the copy it will show
function preloadOf(main, src) {
  if (!src) return null
  const img = main.match(/<img\b[^>]*>/g)?.find((t) => t.includes(` src="${src.replaceAll('&', '&amp;')}"`))
  const get = (a) => (img && new RegExp(`\\s${a}="([^"]*)"`).exec(img)?.[1].replaceAll('&amp;', '&')) || null
  const sizes = get('sizes')?.replace(/^auto,\s*/, '')
  return {href: src, srcSet: get('srcset'), sizes: sizes || null}
}

const meta = (p) => ({title: titleOf(p, ''), description: e(CONTENT.get(p).description || ''), noindex: CONTENT.get(p).noindex})

const blocks = (p) => CONTENT.get(p).blocks.map((b) => ({...b}))

const P = (html) => ({t: 'p', html})

// ---------------------------------------------------------------- doctors

function buildDoctor(d) {
  const p = d.href
  let bio, quals, vids
  if ('bio' in d) {
    // from Sanity
    bio = d.bio
    quals = d.quals
    vids = ytId(d.video) ? [ytId(d.video)] : []
  } else {
    const bs = blocks(p).filter((b) => b.t !== 'button')
    vids = bs.filter((b) => b.t === 'video' && ytId(b.src)).map((b) => ytId(b.src))
    const qualsBlock = bs.find((b) => ['h4', 'p'].includes(b.t) && /^\(.*\)$/.test(stripTags(b.html || '').trim())) || null
    bio = bs.filter((b) => b !== qualsBlock && !['video', 'h4'].includes(b.t))
    quals = qualsBlock ? stripChars(stripTags(qualsBlock.html), '() ') : d.quals
  }
  const first = d.name.split(/\s+/).pop()
  let thumb
  if ('thumb' in d) {
    thumb = d.thumb
  } else {
    thumb = `/assets/img/video-thumbs/${d.photo}.webp`
    if (!fs.existsSync(path.join(ROOT, 'public', thumb))) thumb = null
  }
  const videoHtml = vids.length ? `<div class="doc-video">${videoCard(vids[0], `Meet ${d.name}`, thumb)}</div>` : ''
  const others = S.DOCTORS.filter((x) => x !== d)
  const note = d.note && !(d.days || '').includes('leave') ? `<p class="doc-hero__note">${e(d.note)}</p>` : ''
  const body = `
<section class="doc-hero">
  <div class="wrap doc-hero__grid">
    <div class="doc-hero__copy">
      ${crumbs([['Doctors', '/our-team/'], [d.name, null]])}
      <h1 class="phero__title">${e(d.name)}</h1>
      ${quals ? `<p class="doc-hero__quals">${e(quals)}</p>` : ''}
      ${d.role ? `<p class="doc-hero__role">${e(d.role)}</p>` : ''}
      <p class="doc-hero__interest"><span>Interests</span>${e(d.interest)}</p>
      <dl class="doc-facts">
        <div><dt>Consulting days</dt><dd>${e(d.days)}</dd></div>
        <div><dt>New patients</dt><dd>${e(d.new)}</dd></div>
      </dl>
      ${note}
      ${bookButtons(true, `Book with Dr ${first}`)}
    </div>
    <figure class="doc-hero__photo">${img(d.img, d.name, '', false)}</figure>
  </div>
</section>
<section class="ps doc-bio">
  <div class="wrap doc-bio__grid">
    <div class="doc-bio__text">
      <h2 class="h2">About ${e(d.name)}</h2>
      ${bio.length ? prose(bio) : '<p>' + e(d.name) + ' enjoys all aspects of general practice at Sunstate Family Practice. Book online to see ' + e(d.name) + '.</p>'}
    </div>
    <aside class="doc-bio__side">
      ${videoHtml}
      <div class="doc-card">
        <h3>Book with ${e(d.name)}</h3>
        <p>Choose ${e(d.name)} when you book online with HotDoc, or call reception.</p>
        <a class="btn btn--green" href="${S.HOTDOC}" target="_blank" rel="noopener">Book online</a>
        <a class="textlink" href="${S.TEL}">Call ${S.PHONE}</a>
      </div>
    </aside>
  </div>
</section>
${doctorsRail('Meet the rest of the team', 'Every doctor at Sunstate shares our passion for long term preventative health care.', others)}
${finalCta()}`
  write(p, {body, currentSection: '/our-team/', schema: {image: d.img}, ...meta(p)})
}

// ---------------------------------------------------------------- content pages (built from sections)

// each page's sections: content/pages.json, replaced by the page's sections in Sanity
let SECTIONS = null

// the homepage's section types and their defaults in content/home.json
const HOME_TYPES = {homeHeroSection: 'hero', homeStagesSection: 'stages', homeTbmSection: 'tbm', homeServicesSection: 'services',
  homeAboutSection: 'about', homeLocalSection: 'local', homeVisitSection: 'visit', homeValuesSection: 'values', homeDoctorsSection: 'doctors',
  homeFeesSection: 'fees', homeNewsSection: 'news', homeFaqSection: 'faq', homeFinalSection: 'final', homeContactSection: 'contact'}

/** A homepage section laid over its defaults, field by field (any empty field keeps the content/home.json text). */
function homeSection(sec) {
  const key = HOME_TYPES[sec._type]
  const data = {...mergeHome(HOME[key], sec), _type: sec._type}
  if (key === 'fees') data.glance = FEES.glance
  return data
}

function buildPage(p) {
  const sections = SECTIONS.get(p).map((s) => (HOME_TYPES[s._type] ? homeSection(s) : s))
  const hero = sections.find((s) => s._type === 'heroSection' && s.variant !== 'plain' && s.image)
  const opts = {}
  // the FAQ list's questions are also listed in the page's structured data, with any other questions and answers on the page
  const faqList = sections.find((s) => s._type === 'faqListSection')
  if (faqList) opts.faqs = faqList.items || []
  const faqs = sections.flatMap((s) => {
    if (s._type === 'faqListSection' || s._type === 'homeFaqSection') return (s.items || []).map((q) => faqItem(q.q ?? q.question, q.a ?? q.answer))
    if (s._type === 'contentSection') return (s.body || []).filter((b) => b.t === 'qa').map((q) => faqItem(q.q, q.a))
    return []
  })
  const service = Object.values(S.SERVICES).find((x) => x.href === p)
  // suburb pages: the suburb, and the services their service cards show
  const slug = p.replace(/^\/+|\/+$/g, '')
  const suburb = S.SUBURBS[slug] && {name: S.SUBURBS[slug].name, services: sections.filter((s) => s._type === 'serviceCardsSection')
    .flatMap((s) => s.services || []).map((href) => Object.values(S.SERVICES).find((x) => x.href === href)).filter(Boolean)}
  const schema = {kind: p === '/' ? 'home' : service ? 'service' : suburb ? 'suburb' : 'page', faqs, image: hero?.image || null, service, suburb}
  // a page's breadcrumb decides which menu item is highlighted
  const parent = hero?.trail?.find((t) => t.href)?.href
  const currentSection = parent || null
  const ctx = {path: p, faqs: opts.faqs || []}
  if (sections.some((s) => HOME_TYPES[s._type])) {
    const heroData = sections.find((s) => s._type === 'homeHeroSection') || {}
    ctx.news = homeNews()
    ctx.video = heroData.video ?? HOME.hero.video
    ctx.videoLabel = heroData.videoLabel ?? HOME.hero.videoLabel
  }
  if (sections.some((s) => s._type === 'sitemapSection')) ctx.sitemap = sitemapGroups()
  const body = renderSections(sections, ctx)
  if (p === '/') return write(p, {body, template: 'home', title: HANDMADE.home.title, description: HANDMADE.home.description, schema})
  write(p, {body, preload: hero ? hero.image : null, currentSection, schema, ...meta(p)})
}

/** Every page search engines may list, grouped for the sitemap page. It runs after every other page is built,
 * so pages with "Hide from search engines" ticked (and the 404 page) are left out. */
function sitemapGroups() {
  // pages redirected in Site settings are left out too
  const listed = (p) => PAGES.has(p) && !PAGES.get(p).noindex && p !== '/404/' && !isRedirected(p)
  const label = (t) => unescape(t).split(/ [|–-] /)[0].trim()
  const used = new Set()
  const group = (key, items) => {
    items = items.filter((i) => listed(i.href) && !used.has(i.href) && used.add(i.href))
    return {key, items}
  }
  const services = group('services', Object.values(S.SERVICES).map((x) => ({href: x.href, label: x.name})))
  const suburbs = group('suburbs', Object.entries(S.SUBURBS).map(([slug, x]) => ({href: `/${slug}/`, label: x.name})))
  const doctors = group('doctors', S.DOCTORS.map((d) => ({href: d.href, label: d.name})))
  const news = group('news', posts().sort((a, b) => b.date - a.date).map((x) => ({href: x.path, label: unescape(x.h1)})))
  // the other pages: the menu's order and labels first, then the rest; old WordPress category archives are left out
  const menu = [{label: 'Home', href: '/'}, ...S.NAV.flatMap((m) => [m, ...(m.children || []).flatMap((c) => [c, ...(c.children || [])])])]
  const rest = [...PAGES.keys()].filter((p) => !p.startsWith('/category/')).map((p) => ({href: p, label: label(PAGES.get(p).title)}))
  const pages = group('pages', [...menu, ...rest].filter((i) => !SECTIONS.get(i.href)?.some((s) => s._type === 'sitemapSection')))
  return [pages, services, suburbs, doctors, news].filter((g) => g.items.length)
}

// ---------------------------------------------------------------- news

/** Parse an ISO date the way the original build did: kept in its own offset (UTC for these dates). */
function parseDate(s) {
  if (!s) return {y: 2020, m: 1, d: 1, t: Date.UTC(2020, 0, 1)}
  const t = new Date(s.replace('Z', '+00:00')).getTime()
  const off = /([+-])(\d\d):(\d\d)$/.exec(s.replace('Z', '+00:00'))
  const shift = off ? (off[1] === '-' ? -1 : 1) * (Number(off[2]) * 60 + Number(off[3])) * 60000 : 0
  const local = new Date(t + shift)
  return {y: local.getUTCFullYear(), m: local.getUTCMonth() + 1, d: local.getUTCDate(), t}
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dateLabel = (d) => `${MONTHS[d.m - 1]} ${d.d}, ${d.y}`
const dateIso = (d) => `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`

function posts() {
  const out = []
  for (const x of CONTENT.values()) {
    if (x.kind !== 'post') continue
    const slug = x.path.replace(/^\/+|\/+$/g, '')
    const text = x.blocks.filter((b) => b.t === 'p').map((b) => stripTags(b.html || '')).join(' ')
    let excerpt = text
    if (cpLen(text) > 170) {
      const cut = cpSlice(text, 0, 170)
      const sp = cut.lastIndexOf(' ')
      excerpt = (sp >= 0 ? cut.slice(0, sp) : cut) + '…'
    }
    out.push({
      ...x, slug, topic: x.topic || S.POST_TOPIC[slug] || 'clinic', excerpt: (x.summary || excerpt).trim(),
      date: parseDate(x.published), h1: x.h1 || x.title.split('|')[0].trim(),
    })
  }
  out.sort((a, b) => b.date.t - a.date.t)
  return out
}

function newsCard(post, lead = false) {
  const pic = post.featured || '/assets/img/family-beach.webp'
  return `<article class="ncard${lead ? ' ncard--lead' : ''}" data-topic="${post.topic}" data-search="${e((post.h1 + ' ' + post.excerpt).toLowerCase())}">
  <a href="${post.path}">
    <figure>${img(pic)}</figure>
    <div class="ncard__body">
      <p class="ncard__meta"><span class="ncard__topic">${e(S.TOPICS[post.topic] || '')}</span><time datetime="${dateIso(post.date)}">${dateLabel(post.date)}</time></p>
      <h3>${e(post.h1)}</h3>
      <p>${e(post.excerpt)}</p>
    </div>
  </a>
</article>`
}

function buildNews(p = '/news/', heading = 'Health News & Advice', crumb = 'News', only = null) {
  const ps = posts().filter((x) => only === null || only(x))
  const [lead, ...rest] = ps
  const counts = Object.fromEntries(Object.keys(S.TOPICS).map((k) => [k, ps.filter((x) => x.topic === k).length]))
  const chips =
    '<button type="button" class="chip is-active" data-topic-filter="all" aria-pressed="true">All <span>' + ps.length + '</span></button>' +
    Object.entries(S.TOPICS).filter(([k]) => counts[k]).map(([k, v]) => `<button type="button" class="chip" data-topic-filter="${k}" aria-pressed="false">${e(v)} <span>${counts[k]}</span></button>`).join('')
  const body = `
<section class="news-hero">
  <div class="wrap">
    ${crumbs([[crumb, null]])}
    <h1 class="phero__title">${e(heading)}</h1>
    <p class="news-hero__lead">Health advice from our Victoria Point GPs, plus the latest clinic news.</p>
  </div>
  <div class="wrap news-hero__lead-card">${newsCard(lead, true)}</div>
</section>
<section class="ps news-list">
  <div class="wrap">
    <div class="news-tools">
      <div class="chips" role="group" aria-label="Filter by topic">${chips}</div>
      <div class="faq-search news-search">
        <label for="news-q" class="sr-only">Search articles</label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>
        <input id="news-q" type="search" placeholder="Search articles" data-news-search autocomplete="off">
      </div>
    </div>
    <p class="faq-empty" data-news-empty hidden>No articles match. Try another topic or search term.</p>
    <div class="ngrid" data-news-grid>${rest.map((x) => newsCard(x)).join('')}</div>
    <div class="news-more"><button class="btn btn--plum" type="button" data-news-more>Show more articles</button></div>
  </div>
</section>
${finalCta()}`
  const m = p === '/news/' ? meta('/news/') : {title: `${heading} | Sunstate Family Practice`, description: e('Clinic news and health advice from Sunstate Family Practice, Victoria Point.')}
  write(p, {body, currentSection: '/news/', ...m})
}

/** The six newest articles for the homepage; the first shows its summary, cut at the end of a sentence. */
function homeNews() {
  return posts().slice(0, 6).map((p) => {
    let excerpt = p.excerpt
    if (excerpt.endsWith('…')) {
      const end = Math.max(...['. ', '? ', '! '].map((x) => excerpt.lastIndexOf(x)))
      if (end > 0) excerpt = excerpt.slice(0, end + 1)
    }
    return {
      path: p.path, title: p.h1, iso: dateIso(p.date), label: dateLabel(p.date), excerpt,
      image: p.homeImage || HOME.news.photos?.[p.slug] || p.featured || '/assets/img/family-beach.webp',
    }
  })
}

function buildPost(post, allPosts) {
  const p = post.path
  let bs = post.blocks.map((b) => ({...b}))
  // the live template repeats the title as a heading inside the post body
  if (bs.length && ['h1', 'h2', 'h3'].includes(bs[0].t) && cleanText(bs[0].text).toLowerCase() === post.h1.toLowerCase()) bs = bs.slice(1)
  const feat = post.featured || null
  let same = allPosts.filter((x) => x.topic === post.topic && x.path !== p).slice(0, 3)
  if (same.length < 3) same = [...same, ...allPosts.filter((x) => x.path !== p && !same.includes(x)).slice(0, 3 - same.length)]
  let bodyHtml = prose(bs)
  if (!bodyHtml.trim()) bodyHtml = '<p>This announcement was shared as an image.</p>'
  const topic = S.TOPICS[post.topic] || 'News'
  const body = `
<article class="article">
  <header class="article__hero">
    <div class="wrap article__hero-grid">
      <div class="article__head">
        ${crumbs([['News', '/news/'], [topic, null]])}
        <p class="ncard__meta"><span class="ncard__topic">${e(topic)}</span><time datetime="${dateIso(post.date)}">${dateLabel(post.date)}</time></p>
        <h1 class="article__title">${e(post.h1)}</h1>
      </div>
      ${feat ? `<figure class="article__feat">${img(feat, '', '', false)}</figure>` : ''}
    </div>
  </header>
  <div class="wrap article__grid">
    <div class="article__body prose">${bodyHtml}</div>
    <aside class="article__side">
      <div class="doc-card">
        <h3>Talk to a Sunstate GP</h3>
        <p>General information can’t replace advice about your own health. Book an appointment to discuss it with your doctor.</p>
        <a class="btn btn--green" href="${S.HOTDOC}" target="_blank" rel="noopener">Book online</a>
        <a class="textlink" href="${S.TEL}">Call ${S.PHONE}</a>
      </div>
    </aside>
  </div>
</article>
<section class="ps ps--mist more-news">
  <div class="wrap">
    <div class="news__head"><h2 class="h2">Keep reading</h2><a class="textlink" href="/news/">All news</a></div>
    <div class="ngrid ngrid--3">${same.map((x) => newsCard(x)).join('')}</div>
  </div>
</section>
${finalCta()}`
  const schema = {kind: 'post', image: feat, post: {headline: post.h1, published: post.published, modified: post.modified, topic}}
  write(p, {body, schema, currentSection: '/news/', preload: feat, ...meta(p)})
}

// ---------------------------------------------------------------- Sanity

/** A logo or badge from Site settings: the site's own copy until an editor swaps it, with its size from the asset id. */
function chromeImage(photo, def) {
  const src = photoSrc(photo, '?w=800&fit=max&auto=format')
  if (!src) return def
  const size = /-(\d+)x(\d+)-/.exec(photo.asset._ref)
  const local = src === photo.localSrc
  return {src, alt: photo.alt ?? def.alt, w: local ? def.w : size ? Number(size[1]) : null, h: local ? def.h : size ? Number(size[2]) : null}
}

/** The header, menu and footer from Site settings; any empty field keeps the default in lib/site/sitedata.js. */
function applyChrome(st) {
  const H = S.HEADER
  const F = S.FOOTER
  H.logo = chromeImage(st.logo, H.logo)
  for (const [key, field] of [['homeLabel', 'logoLinkLabel'], ['bookOnline', 'bookOnlineLabel'], ['bookNow', 'bookNowLabel'], ['callLabel', 'callLabel'], ['callPrefix', 'callPrefix']]) {
    H[key] = st[field] || H[key]
  }
  const links = (list) => (list || []).filter((l) => l.label && l.href).map((l) => ({label: l.label, href: l.href}))
  // drop-down links, each with the links shown indented under it
  const subLinks = (list) => links(list).map((l, i) => {
    const children = links((list || []).filter((x) => x.label && x.href)[i].children)
    return children.length ? {...l, children} : l
  })
  if (st.menu?.length) {
    S.NAV = st.menu.filter((m) => m.label && m.href).map((m) => {
      const children = subLinks(m.children)
      return children.length ? {label: m.label, href: m.href, children} : {label: m.label, href: m.href}
    })
  }
  for (const [key, field] of [['contactTitle', 'footerContactTitle'], ['afterHoursLabel', 'footerAfterHoursLabel'], ['suburbsTitle', 'suburbsTitle'],
    ['copyright', 'copyright'], ['poweredByLabel', 'poweredByLabel'], ['poweredByName', 'poweredByName'], ['poweredByUrl', 'poweredByUrl'], ['sitemapLabel', 'sitemapLabel']]) {
    F[key] = st[field] || F[key]
  }
  if (st.footerColumns?.length) F.columns = st.footerColumns.map((c) => ({title: c.title || '', links: links(c.links)}))
  const disclaimer = ptToBlocks(st.disclaimer).filter((b) => b.t === 'p').map((b) => b.html).join('<br>')
  if (disclaimer) F.disclaimer = fixLinks(disclaimer)
  F.badge = chromeImage(st.badge, F.badge)
  F.poweredByIcon = chromeImage(st.poweredByIcon, F.poweredByIcon)

  // texts repeated across pages
  const fill = (target, pairs) => {
    for (const [key, field] of pairs) target[key] = st[field] || target[key]
  }
  fill(S.MAP, [['link', 'mapLink'], ['embed', 'mapEmbed']])
  fill(S.CTA, [['heading', 'ctaHeading'], ['text', 'ctaText'], ['hoursTitle', 'ctaHoursTitle'], ['hoursNote', 'ctaHoursNote'],
    ['locationTitle', 'ctaLocationTitle'], ['directionsLabel', 'ctaDirectionsLabel']])
  S.CTA.image = photoSrc(st.ctaImage, '?w=2000&fit=max&auto=format') || S.CTA.image
  fill(S.QUICK, [['bookingTitle', 'quickBookingTitle'], ['bookingText', 'quickBookingText'], ['bookingTextHome', 'quickBookingTextHome'],
    ['afterHoursLabel', 'quickAfterHoursLabel'], ['directionsText', 'quickDirectionsText'], ['feesTitle', 'quickFeesTitle'],
    ['feesText', 'quickFeesText'], ['feesHref', 'quickFeesLink']])
  const FM = S.FORM
  fill(FM, [['heading', 'formHeading'], ['intro', 'formIntro'], ['note', 'formNote'], ['phoneLabel', 'formPhoneLabel'],
    ['emailLabel', 'formEmailLabel'], ['visitLabel', 'formVisitLabel'], ['embedId', 'formEmbedId'], ['embedName', 'formEmbedName'], ['embedHeight', 'formEmbedHeight']])
}

/** Swap in the content editors manage in Sanity: settings, fees, doctors, FAQs, news and page text. */
function applySanity(data) {
  const st = data.settings || {}
  S.PHONE = st.phone || S.PHONE
  S.TEL = tel(S.PHONE)
  S.HOTDOC = st.bookingUrl || S.HOTDOC
  for (const [key, field] of [['AFTER_HOURS', 'afterHours'], ['EMAIL', 'email'], ['FAX', 'fax'], ['ADDRESS', 'address'],
    ['FACEBOOK', 'facebook'], ['YOUTUBE', 'youtube'], ['INSTAGRAM', 'instagram'], ['HOURS_NOTE', 'hoursNote']]) {
    S[key] = st[field] || (field === 'instagram' ? '' : S[key])
  }
  if (st.hours?.length) S.HOURS = st.hours.map((h) => [h.days || '', h.times || ''])
  applyChrome(st)

  if (data.fees) {
    for (const key of Object.keys(FEES)) FEES[key] = data.fees[key] || (Array.isArray(FEES[key]) ? [] : '')
  }

  if (data.doctors?.length) {
    S.DOCTORS = data.doctors.filter((d) => d.slug).map((d) => ({
      id: d._id, slug: d.slug, name: d.name, quals: d.qualifications || '', role: d.role || '',
      interest: d.interests || '', days: d.consultingDays || '', new: d.newPatients || '',
      note: d.note || '', href: `/our-team/${d.slug}/`,
      img: (d.photo || '') + '?w=800&h=800&fit=crop&auto=format',
      thumb: d.thumb ? d.thumb + '?w=1280&h=720&fit=crop&auto=format' : null,
      video: d.video || '', bio: ptToBlocks(d.bio),
    }))
    for (const d of data.doctors) {
      const page = CONTENT.get(`/our-team/${d.slug}/`)
      if (page && d.seoTitle) page.title = d.seoTitle
      if (page && d.seoDescription) page.description = d.seoDescription
      if (page) page.noindex = Boolean(d.noindex)
    }
  }

  for (const pg of data.pages || []) {
    const page = CONTENT.get(pg.path)
    if (!page || !SECTIONS.has(pg.path)) continue
    // homepage sections keep Sanity's shape: homeSection() lays them over content/home.json
    if (pg.sections?.length) SECTIONS.set(pg.path, pg.sections.map((s) => (HOME_TYPES[s._type] ? s : sectionFromSanity(s))))
    if (pg.path === '/') {
      if (pg.seoTitle) HANDMADE.home = {...HANDMADE.home, title: pg.seoTitle}
      if (pg.seoDescription) HANDMADE.home = {...HANDMADE.home, description: pg.seoDescription}
      HANDMADE.home = {...HANDMADE.home, noindex: Boolean(pg.noindex)}
      continue
    }
    if (pg.seoTitle) page.title = pg.seoTitle
    if (pg.seoDescription) page.description = pg.seoDescription
    page.noindex = Boolean(pg.noindex)
    const svc = S.SERVICES.find((x) => x.href === pg.path)
    if (svc) {
      svc.name = pg.cardTitle || svc.name
      svc.summary = pg.cardText || svc.summary
      svc.img = photoSrc(pg.cardImage) || svc.img
    }
  }

  if (data.topics?.length) S.TOPICS = Object.fromEntries(data.topics.map((x) => [x.key, x.name]))

  if (data.posts?.length) {
    for (const [k, v] of [...CONTENT]) if (v.kind === 'post') CONTENT.delete(k)
    for (const p of data.posts) {
      if (!p.slug) continue
      const pagePath = `/${p.slug}/`
      const summary = p.excerpt || ''
      CONTENT.set(pagePath, {
        path: pagePath, kind: 'post', h1: p.title, blocks: ptToBlocks(p.body), topic: p.topic || 'clinic',
        title: p.seoTitle || `${p.title} - Sunstate Family Practice`,
        description: p.seoDescription || summary || cpSlice(plain(p.body), 0, 155),
        published: p.publishedAt, modified: p._updatedAt, summary, noindex: Boolean(p.noindex),
        featured: p.image ? p.image + IMG : null,
        homeImage: photoSrc(p.homeImage, '?w=900&fit=max&auto=format'),
      })
    }
  }
}

// section fields holding rich text, and photos shown full width
const RICH = ['intro', 'body', 'lead', 'after', 'list', 'links', 'caption']
const WIDE = (s) => ['heroSection', 'bannerSection', 'localSection', 'ctaSection'].includes(s._type) || (s._type === 'contentSection' && s.variant === 'band')

/** A section from Sanity, shaped like content/pages.json: rich text as build blocks, photos as addresses. */
function sectionFromSanity(sec) {
  const s = {...sec}
  const rich = (o) => {
    for (const f of RICH) if (Array.isArray(o[f])) o[f] = ptToBlocks(o[f])
    return o
  }
  rich(s)
  for (const f of ['options', 'areas', 'jobs']) if (Array.isArray(s[f])) s[f] = s[f].map((x) => rich({...x}))
  if (Array.isArray(s.picks)) s.picks = s.picks.map((x) => ({...x, text: ptToBlocks(x.text)}))
  if (s.areas) s.areas = s.areas.map((x) => ({...x, image: photoSrc(x.image)}))
  if (s.items && s._type === 'faqListSection') s.items = s.items.filter((q) => q.question).map((q) => ({q: q.question, a: ptToBlocks(q.answer), anchor: q.anchor || ''}))
  if (s._type === 'localSection' && s.sideImage?.alt) s.sideImageAlt = s.sideImage.alt
  s.image = photoSrc(s.image, WIDE(s) ? '?w=2000&fit=max&auto=format' : IMG)
  s.sideImage = photoSrc(s.sideImage)
  s.image2 = photoSrc(s.image2)
  return s
}

// homepage fields holding paragraphs (rich text in Sanity, HTML in content/home.json)
const HOME_RICH = new Set(['body', 'minutesText', 'intro', 'answer'])

/** Lay a homepage section from Sanity over its defaults in content/home.json, field by field. */
function mergeHome(def, doc) {
  if (doc === undefined || doc === null || doc === '') return def
  if (Array.isArray(def)) {
    if (!Array.isArray(doc) || !doc.length) return def
    if (typeof def[0] === 'string') return doc.filter(Boolean)
    return doc.map((x, i) => {
      const item = mergeHome(def[i] || def[0], x)
      // ids for the page's script and links: never borrowed from another item
      if ('key' in item) item.key = x.key || `s${i}`
      if ('anchor' in item || x.anchor) item.anchor = x.anchor || ''
      return item
    })
  }
  if (typeof def === 'object') {
    if ('src' in def) {
      const size = def.w ? `?w=${def.w}&h=${def.h}&fit=crop&auto=format` : '?w=2000&fit=max&auto=format'
      const src = photoSrc(doc, size)
      return src ? {...def, src, alt: doc.alt ?? def.alt} : def
    }
    const out = {...def}
    for (const k of Object.keys(def)) {
      if (k === 'photos') continue
      if (HOME_RICH.has(k)) {
        const ps = ptToBlocks(doc[k]).filter((b) => b.t === 'p').map((b) => b.html)
        if (ps.length) out[k] = ps
      } else out[k] = mergeHome(def[k], doc[k])
    }
    return out
  }
  return doc
}


// ---------------------------------------------------------------- run

async function build() {
  CONTENT = new Map(readJson('live.json').map((x) => [x.path, x]))
  HANDMADE = readJson('handmade.json')
  FEES = readJson('fees.json')
  HOME = readJson('home.json')
  SECTIONS = new Map(Object.entries(readJson('pages.json')))
  // the page shown for addresses that don't exist (app/not-found.js); it isn't a page of its own
  CONTENT.set('/404/', {path: '/404/', title: 'Page not found | Sunstate Family Practice', description: '', blocks: []})
  // where the contact form sends people after they submit it
  CONTENT.set('/sitemap/', {path: '/sitemap/', title: 'Sitemap | Sunstate Family Practice', description: 'Every page on the Sunstate Family Practice website: services, suburbs, doctors and health news.', blocks: []})
  CONTENT.set('/melanoma-checks-victoria-point/', {path: '/melanoma-checks-victoria-point/', title: 'Melanoma Checks Victoria Point | Sunstate Family Practice', description: 'Melanoma checks in Victoria Point with dermoscopy and on-site biopsy. Learn early melanoma symptoms and when to get a mole checked. No referral needed.', blocks: []})
  CONTENT.set('/basal-cell-carcinoma/', {path: '/basal-cell-carcinoma/', title: 'Basal Cell Carcinoma Treatment Victoria Point | Sunstate', description: 'Basal cell carcinoma (BCC) symptoms, early signs and treatment explained. GP skin checks, biopsy and excision on site in Victoria Point. No referral needed.', blocks: []})
  CONTENT.set('/thank-you-contact/', {path: '/thank-you-contact/', title: 'Thank you | Sunstate Family Practice', description: 'Thank you for contacting Sunstate Family Practice. Our reception team will get back to you during opening hours.', blocks: [], noindex: true})
  PAGES = new Map()
  setSite(baseSite())
  const data = await fetchContent()
  // redirects first, so links to an old address go straight to the new one: Site settings > Redirects, or for builds
  // without Sanity the copy in content/redirects.json
  setEditorRedirects(data ? data.settings?.redirects : readJson('redirects.json'))
  if (data) applySanity(data)

  loadAltFile(path.join(ROOT, 'content', 'image-alts.json'))
  // fallback alt text from what each photo shows, for photos an editor hasn't described (lib/site/alt.js)
  for (const d of S.DOCTORS) setDefaultAlt(d.img, d.name)
  for (const x of Object.values(S.SERVICES)) setDefaultAlt(x.img, x.name)
  for (const x of Object.values(S.SUBURBS)) setDefaultAlt(x.img, `${x.name}, Queensland`)
  for (const x of posts()) for (const src of [x.featured, x.homeImage, HOME.news.photos?.[x.slug]]) setDefaultAlt(src, x.h1)
  write('/fees/', {body: feesMain(FEES), template: 'fees', ...HANDMADE.fees, schema: {faqs: FEES.faqs.map((q) => faqItem(q.question, q.answer))}})
  // the sitemap page lists the other pages, so it is built last
  const lists = (p) => SECTIONS.get(p).some((s) => s._type === 'sitemapSection')
  for (const p of SECTIONS.keys()) if (!lists(p)) buildPage(p)
  for (const d of S.DOCTORS) buildDoctor(d)
  const allPosts = posts()
  buildNews()
  buildNews('/category/clinic-news/', 'Clinic News', 'Clinic News')
  buildNews('/category/doctors/', 'Doctors', 'Doctors', (x) => x.topic === 'clinic')
  buildNews('/category/uncategorised/', 'Uncategorised', 'Uncategorised')
  for (const post of allPosts) buildPost(post, allPosts)
  for (const p of SECTIONS.keys()) if (lists(p)) buildPage(p)
  // /llms.txt lists the same pages as the sitemap page (app/llms.txt/route.js)
  const llms = llmsTxt({S, groups: sitemapGroups(), pages: PAGES})
  return {pages: PAGES, site: S, llms}
}

let built = null

/** Every page of the site, built once per process. */
export function getSite() {
  built ??= build()
  return built
}
