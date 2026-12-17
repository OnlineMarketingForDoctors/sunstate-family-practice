// Page sections: each page is a list of sections, edited in Sanity ("Page sections") or, for local builds,
// read from content/pages.json. Every section type has one renderer here; the page's order is the section order.
//
// A section arrives as a plain object: {_type, ...fields}. Rich text is a list of build blocks (see prose()),
// photos are addresses.
import {e, stripTags, titleCase, unescape} from './util.js'
import {
  S, bookButtons, contactSection, doctorsRail, finalCta, fixLinks, h2, h3Groups, hoursRows, img, numberedSteps, pageHero,
  crumbs, prose, qaItem, quickBar, relatedServices, sectionBand, sectionCards, sectionChecklist, sectionCompare, sectionFaq,
  sectionSplit, sectionSteps, sectionText, ytId,
} from './render.js'
import {HOME_SECTIONS} from './templates.js'
import {setDefaultAlt} from './alt.js'


const MAP_TITLE = 'Map of Sunstate Family Practice, 127 Link Road, Victoria Point'
const tone = (t) => (t === 'mist' ? 'ps--mist' : '')
const title = (s) => (s.kicker ? [s.kicker, s.heading || ''] : s.heading || '')
const bs = (x) => x || []

// ---------------------------------------------------------------- tops

function hero(s) {
  const trail = bs(s.trail).map((t) => [t.label, t.href || null])
  if (s.variant === 'plain') {
    return `
<section class="news-hero legal-hero">
  <div class="wrap">
    ${crumbs(trail)}
    <h1 class="phero__title">${e(s.title)}</h1>
  </div>
</section>`
  }
  const out = pageHero(s.title, prose(bs(s.intro)), s.image, trail, {chip: s.pill || null, kicker: s.kicker || null})
  return s.quickBar ? out + '\n' + quickBar() : out
}

/** Opening statement: large text beside a layered photo pair. */
function statement(s) {
  const satHtml = s.sideImage ? `<figure class="stmt__sat reveal-img">${img(s.sideImage)}</figure>` : ''
  return `
<section class="stmt">
  <div class="wrap stmt__grid">
    <div class="stmt__copy">${prose(bs(s.body))}</div>
    <div class="stmt__media">
      <figure class="stmt__img reveal-img">${img(s.image)}</figure>
      ${satHtml}
    </div>
  </div>
</section>`
}

// ---------------------------------------------------------------- general content

const isStepNumber = (b) => b.t === 'p' && /^\d$/.test(stripTags(b.html).trim())

/** A heading and its text, in the layout the editor picked. */
function content(s) {
  const t = title(s)
  const blocks = bs(s.body)
  if (!blocks.length) return ''
  const [lead, groups] = h3Groups(blocks)
  switch (s.variant) {
    case 'faq': {
      const qas = blocks.filter((b) => b.t === 'qa')
      return sectionFaq(t, prose(blocks.filter((b) => b.t !== 'qa')), qas.map((q, i) => qaItem(q, i === 0)).join(''), '', s.image, s.image2 || s.image)
    }
    case 'steps': {
      const numbered = numberedSteps(blocks)
      if (numbered) {
        const pre = blocks.slice(0, blocks.findIndex(isStepNumber))
        return sectionSteps(t, prose(pre), numbered.map((x) => [x.title, prose(x.blocks)]), s.image || null, tone(s.tone))
      }
      return sectionSteps(t, prose(lead), groups.map((g) => [g[0], prose(g[1])]), s.image || null, tone(s.tone))
    }
    case 'compare': {
      const [a, b] = [groups[0] || ['', []], groups[1] || ['', []]]
      // text after the second column's list goes under the columns
      const end = b[1].map((x) => x.t).lastIndexOf('ul') + 1 || b[1].map((x) => x.t).lastIndexOf('ol') + 1
      const [bBody, after] = end ? [b[1].slice(0, end), b[1].slice(end)] : [b[1], []]
      return sectionCompare(t, prose(lead), [a[0], prose(a[1])], [b[0], prose(bBody, true)], prose(after), s.image || null)
    }
    case 'cards':
      return sectionCards(t, prose(lead), groups.map((g) => [g[0], prose(g[1])]), '', tone(s.tone))
    case 'checklist': {
      const lists = blocks.filter((b) => b.t === 'ul')
      const i = lists.length ? blocks.indexOf(lists[0]) : blocks.length
      const listsHtml = lists.map((l) => prose([l], true)).join('')
      return sectionChecklist(t, prose(blocks.slice(0, i)), listsHtml, prose(blocks.slice(i).filter((b) => b.t !== 'ul')), s.noPhoto ? null : s.image || null, tone(s.tone), !s.noButtons)
    }
    case 'band':
      return sectionBand(t, prose(blocks), s.image, Boolean(s.flip))
    case 'text':
      return sectionText(t, prose(blocks), tone(s.tone), Boolean(s.buttons))
    default:
      return sectionSplit(t, prose(blocks), s.image, s.sideImage || null, Boolean(s.flip), tone(s.tone), prose(bs(s.caption)), s.doctor?._ref ? S.DOCTORS.find((d) => d.id === s.doctor._ref.replace(/^drafts\./, '')) || null : null, Boolean(s.buttons))
  }
}

/** A photo banner with a short message and one link. */
function banner(s) {
  const link = s.linkHref ? `\n    <a class="${s.button ? 'btn btn--plum' : 'textlink'}" href="${e(s.linkHref)}">${e(s.linkLabel || '')}</a>` : ''
  return `
<section class="ps ps--band">
  <div class="ps-band__bg" aria-hidden="true">${img(s.image)}</div>
  <div class="wrap"><div class="ps-band__card">
    <h2 class="h2">${e(s.heading)}</h2>
    <p>${e(s.text)}</p>${link}
  </div></div>
</section>`
}

function videos(s) {
  const pairs = bs(s.videos).map((v) => [ytId(v.url), v.title || 'Watch the video']).filter((v) => v[0])
  if (!pairs.length) return ''
  const [firstId, firstTitle] = pairs[0]
  for (const [vid, t] of pairs) for (const size of ['mqdefault', 'hqdefault']) setDefaultAlt(`https://i.ytimg.com/vi/${vid}/${size}.jpg`, `Video: ${t}`)
  const items = pairs
    .map(([vid, t], i) => `<li><button type="button"${i === 0 ? ' class="is-active"' : ''} data-video="${vid}"><img src="https://i.ytimg.com/vi/${vid}/mqdefault.jpg" alt="" loading="lazy"><span>${e(t)}</span></button></li>`)
    .join('')
  return `
<section class="videos" aria-labelledby="videos-title">
  <div class="wrap">
    <div class="videos__head">
      <div>
        <h2 id="videos-title" class="h2 h2--light">${e(s.heading || 'Questions answered on camera')}</h2>
        <p class="lead--light">${e(s.lead || 'Short videos from our team, filmed at the practice.')}</p>
      </div>
      <a class="videos__channel" href="${e(S.YOUTUBE || 'https://www.youtube.com/@SunstateFamilyPracticeandSkinC')}" target="_blank" rel="noopener">More on our YouTube channel</a>
    </div>
    <div class="videos__grid">
      <div class="videos__player">
        <div class="yt" data-yt data-id="${firstId}">
          <img src="https://i.ytimg.com/vi/${firstId}/hqdefault.jpg" alt="" data-yt-thumb loading="lazy">
          <button class="yt__play" type="button" data-yt-play aria-label="Play video: ${e(firstTitle)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>
        </div>
        <p class="videos__now" data-yt-title>${e(firstTitle)}</p>
      </div>
      <div class="videos__list"><ol class="playlist">${items}</ol></div>
    </div>
  </div>
</section>`
}

function timeline(s) {
  const events = bs(s.events)
    .map((x) => `      <li${String(x.year || '').length > 6 ? ' class="timeline__long"' : ''}><span class="timeline__year">${e(x.year || '')}</span><div><h3>${e(x.title || '')}</h3><p>${e(x.text || '')}</p></div></li>\n`)
    .join('')
  return `
<section class="ps timeline-sec ps--mist">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(s.heading)}</h2><div class="ps-head__lead"><p>${e(s.lead)}</p></div></div>
    <ol class="timeline">
${events}    </ol>
  </div>
</section>`
}

// suburbs with their own page on this site
const SUBURB_PAGES = {Thornlands: 'thornlands-doctors', Cleveland: 'cleveland-doctors', 'Redland Bay': 'redland-bay-doctors', Sheldon: 'sheldon-doctors',
  Capalaba: 'capalaba-doctors', 'Alexandra Hills': 'alexandra-hills-doctors', 'Wellington Point': 'wellington-point-doctors'}

function local(s) {
  const chips = bs(s.suburbs).map((n) => (SUBURB_PAGES[n] ? `<li><a href="/${SUBURB_PAGES[n]}/">${e(n)}</a></li>` : `<li><span>${e(n)}</span></li>`)).join('')
  return `
<section class="local" aria-labelledby="local-title">
  <div class="local__bg" aria-hidden="true">${img(s.image)}</div>
  <div class="wrap local__inner">
    <div class="local__copy">
      <h2 id="local-title" class="h2 h2--light local__title">${e(s.heading)}</h2>
      ${prose(bs(s.body))}
      <ul class="suburb-chips">${chips}</ul>
    </div>
    <figure class="local__sat">${img(s.sideImage || FALLBACK_PHOTO, s.sideImageAlt || '')}<figcaption><strong>${e(s.captionTitle || '')}</strong><span class="suburbs">${e(s.captionText || '')}</span></figcaption></figure>
  </div>
</section>`
}

// ---------------------------------------------------------------- services and people

const serviceByHref = (href) => S.SERVICES.find((x) => x.href === href)

function serviceCards(s) {
  const cards = bs(s.services).map(serviceByHref).filter(Boolean)
    .map((x) => `<li class="rel"><a href="${x.href}">${img(x.img)}<span class="rel__body"><strong>${e(x.name)}</strong><span>${e(x.summary)}</span></span></a></li>`)
    .join('')
  return `
<section class="ps svc-grid">
  <div class="wrap">
    <div class="ps-head">${h2(s.heading)}<div class="ps-head__lead">${prose(bs(s.lead))}</div></div>
    <ul class="svc-grid__list">${cards}</ul>
    <p class="ps-after"><a class="textlink" href="/our-services/">See all services</a></p>
  </div>
</section>`
}

function featuredServices(s) {
  const feature = S.SERVICES.map(
    (x) =>
      `<li class="hubcard"><a href="${x.href}"><figure>${img(x.img)}</figure><div><h3>${e(x.name)}</h3><p>${e(x.summary)}</p><span class="hubcard__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a></li>`,
  ).join('')
  return `
<section class="ps hub">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(s.heading)}</h2><div class="ps-head__lead"><p>${e(s.lead)}</p></div></div>
    <ul class="hub__grid">${feature}</ul>
  </div>
</section>`
}

function serviceList(s) {
  const chips = bs(s.items).map((i) => (i.href ? `<li><a href="${e(i.href)}">${e(i.label)}</a></li>` : `<li><span>${e(i.label)}</span></li>`)).join('')
  return `
<section class="ps ps--mist allsvc">
  <div class="wrap allsvc__grid">
    <div>
      <h2 class="h2">${e(s.heading)}</h2>
      <p>${e(s.intro)}</p>
      <figure class="allsvc__img reveal-img">${img(s.image)}</figure>
    </div>
    <ul class="allsvc__list">${chips}</ul>
  </div>
</section>`
}

const SITEMAP_TITLES = {pages: 'pagesTitle', services: 'servicesTitle', suburbs: 'suburbsTitle', doctors: 'doctorsTitle', news: 'newsTitle'}
const SITEMAP_DEFAULTS = {pages: 'Pages', services: 'Services', suburbs: 'Suburbs we serve', doctors: 'Our doctors', news: 'Health news'}

// the list itself comes from the build (ctx.sitemap): every page not hidden from search engines
function sitemap(s, ctx) {
  const groups = bs(ctx.sitemap).map((g) => `
      <div class="sitemap__group sitemap__group--${g.key}">
        <h2 class="sitemap__title">${e(s[SITEMAP_TITLES[g.key]] || SITEMAP_DEFAULTS[g.key])}</h2>
        <ul class="sitemap__list">${g.items.map((i) => `<li><a href="${e(i.href)}">${e(i.label)}</a></li>`).join('')}</ul>
      </div>`).join('')
  return `
<section class="ps sitemap">
  <div class="wrap">${s.heading || s.intro ? `
    <div class="ps-head">${s.heading ? `
      <h2 class="h2">${e(s.heading)}</h2>` : ''}${s.intro ? `
      <div class="ps-head__lead"><p>${e(s.intro)}</p></div>` : ''}
    </div>` : ''}
    <div class="sitemap__grid">${groups}
    </div>
  </div>
</section>`
}

function team(s) {
  const cards = S.DOCTORS.map(
    (d) =>
      `<li class="mate"><a class="mate__link" href="${d.href}">${img(d.img, '')}<div><h3>${e(d.name)}</h3>${d.quals ? `<p class="mate__quals">${e(d.quals)}</p>` : ''}<p>${e(d.interest)}</p><p class="mate__days">${e(d.days)}</p>${d.note && !d.days.includes('leave') ? `<p class="mate__note">${e(d.note)}</p>` : ''}</div></a></li>`,
  ).join('')
  return `
<section class="ps team-page">
  <div class="wrap">
    <div class="ps-head">
      <h2 class="h2">${e(s.heading)}</h2>
      <div class="ps-head__lead"><p>${e(s.lead)}</p></div>
    </div>
    <ul class="team team--page">${cards}</ul>
  </div>
</section>`
}

function jobs(s) {
  const isUpper = (x) => x.toUpperCase() === x && x.toLowerCase() !== x
  const cards = bs(s.jobs)
    .map(
      (j) => `<article class="job"><div class="job__head"><span class="job__tag">Now hiring</span><h3>${e(isUpper(j.title) ? titleCase(j.title) : j.title)}</h3></div>
<details><summary>Read the role description</summary><div class="acc__body">${prose(bs(j.body))}</div></details>
<a class="btn btn--green" href="mailto:${e(s.email || 'manager@sunstatefamilypractice.com.au')}?subject=${e(j.title)}%20application">Apply by email</a></article>`,
    )
    .join('')
  return `
<section class="ps jobs">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(s.heading)}</h2><div class="ps-head__lead"><p>${e(s.lead)}</p></div></div>
    <div class="jobs__grid">${cards}</div>
  </div>
</section>`
}

// ---------------------------------------------------------------- suburb pages

const TRANSPORT_ICONS = {
  driving: '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6zm2.2-1h9.6l-1-3H8.2l-1 3zM7.5 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  bus: '<path d="M6 3h12a2 2 0 0 1 2 2v11a2 2 0 0 1-1 1.7V20a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H9v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2.3A2 2 0 0 1 4 16V5a2 2 0 0 1 2-2zm0 3v5h12V6H6zm1.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  taxi: '<path d="M9 3h6l1 2h1.6a2 2 0 0 1 1.9 1.5L21 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l1.5-4.5A2 2 0 0 1 6.4 5H8l1-2zM6.2 10h11.6l-1-3H7.2l-1 3z"/>',
  cycling: '<path d="M15.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm5.8-10.4L13.3 8l.8.8A6.9 6.9 0 0 0 19 11V9a5 5 0 0 1-3.6-1.5l-1.9-1.9a2 2 0 0 0-2.8 0L7.4 8.9a2 2 0 0 0 0 2.8L10 14v5h2v-6.2l-2.2-2.7zM19 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/>',
}

function transportIcon(t) {
  t = t.toLowerCase()
  const key = t.includes('bus') || t.includes('shopper') ? 'bus' : t.includes('taxi') || t.includes('rideshare') ? 'taxi' : t.includes('cycl') ? 'cycling' : 'driving'
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${TRANSPORT_ICONS[key]}</svg>`
}

function directions(s) {
  const tcards = bs(s.options).map((o) => `<article class="tcard"><span class="tcard__icon">${transportIcon(o.title || '')}</span><h3>${e(o.title || '')}</h3>${prose(bs(o.body))}</article>`).join('')
  const from = s.from || ''
  const origin = from.replaceAll(' ', '+') + '+QLD'
  const after = bs(s.after)
  return `
<section class="ps getting">
  <div class="wrap">
    <div class="getting__top">
      <div class="ps-head">${h2(s.heading)}<div class="ps-head__lead">${prose(bs(s.lead))}</div>
        <a class="btn btn--plum" href="https://www.google.com/maps/dir/?api=1&amp;origin=${e(origin)}&amp;destination=Sunstate+Family+Practice+-+Skin+Cancer+Clinic+Victoria+Point" target="_blank" rel="noopener">Directions from ${e(from)}</a>
      </div>
      <figure class="getting__map"><iframe title="${MAP_TITLE}" src="${e(S.MAP.embed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></figure>
    </div>
    <div class="tcards">${tcards}</div>
    ${after.length ? `<div class="ps-after">${prose(after)}</div>` : ''}
  </div>
</section>`
}

// ---------------------------------------------------------------- FAQs, contact, booking, feedback, text

function faqList(s, ctx) {
  const items = ctx.faqs.map((q, i) => qaItem(q, i === 0).replace('<details', `<details data-faq${q.anchor ? ` id="${e(q.anchor)}"` : ''}`))
  return `
<section class="faq ps faq--page">
  <div class="wrap faq__grid">
    <div class="faq__list">
      <div class="faq-search">
        <label for="faq-q" class="sr-only">Search the questions</label>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>
        <input id="faq-q" type="search" placeholder="Search the questions, for example fees or results" data-faq-search autocomplete="off">
      </div>
      <p class="faq-empty" data-faq-empty hidden>No questions match your search. Call us on <a href="${S.TEL}">${S.PHONE}</a> and we’ll help.</p>
      ${items.join('')}
      ${prose(bs(s.after))}
    </div>
    <div class="faq__media" aria-hidden="true">
      <img class="faq__img faq__img--a" src="${e(s.image)}" alt="" loading="lazy">
      <img class="faq__img faq__img--b" src="${e(s.image2 || s.image)}" alt="" loading="lazy">
    </div>
  </div>
</section>`
}

function contactCards(s) {
  return `
<section class="ps contact-cards">
  <div class="wrap cc-grid">
    <article class="cc"><h2>${e(s.heading || 'Call or visit')}</h2>${prose(bs(s.body))}</article>
    <article class="cc cc--plum"><h2>Consulting hours</h2>
      <table class="hours hours--light" data-hours>${hoursRows()}</table>
      <p>${e(S.HOURS_NOTE)}</p>
    </article>
    <figure class="cc cc--map"><iframe title="${MAP_TITLE}" src="${e(S.MAP.embed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></figure>
  </div>
</section>`
}

/** A photo beside a heading and text (used for "Your Rights"). */
function imageText(s) {
  return `
<section class="ps rights">
  <div class="wrap rights__grid">
    <figure class="rights__img reveal-img">${img(s.image)}</figure>
    <div class="rights__copy"><h2 class="h2">${e(s.heading)}</h2>${prose(bs(s.body))}</div>
  </div>
</section>`
}

function booking(s) {
  return `
<section class="ps booking">
  <div class="wrap booking__grid">
    <div class="booking__widget">
      ${prose(bs(s.intro))}
      <iframe title="Book an appointment with Sunstate Family Practice on HotDoc" src="${S.HOTDOC}" width="100%" height="800" loading="lazy" data-hotdoc-widget="iframe"></iframe>
    </div>
    <aside class="booking__side">
      <div class="doc-card">
        <h3>${e(s.linksTitle || 'Useful links')}</h3>
        ${prose(bs(s.links))}
      </div>
      <div class="doc-card doc-card--plum">
        <h3>Prefer to call?</h3>
        <p>Our reception team can book you in on <a href="${S.TEL}">${S.PHONE}</a>.</p>
      </div>
    </aside>
  </div>
</section>`
}

function highlights(s) {
  return `
<section class="ps fb-well">
  <div class="wrap fb-well__grid">
    <div><h2 class="h2">${e(s.heading)}</h2>${prose(bs(s.intro))}</div>
    <div class="fb-well__card">${prose(bs(s.list), true)}${prose(bs(s.after))}</div>
  </div>
</section>`
}

function areas(s) {
  const html = bs(s.areas).map((x) => `<article class="fb-area"><figure>${img(x.image || FALLBACK_PHOTO)}</figure><div><h4>${e(x.title || '')}</h4>${prose(bs(x.body))}</div></article>`).join('')
  return `
<section class="ps ps--mist">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(s.heading)}</h2>${prose(bs(s.lead))}</div>
    <div class="fb-areas">${html}</div>
  </div>
</section>`
}

function text(s) {
  return `
<section class="ps legal">
  <div class="wrap"><div class="legal__body prose">${prose(bs(s.body))}</div></div>
</section>`
}

// ---------------------------------------------------------------- the page

const RENDER = {
  heroSection: hero,
  statementSection: statement,
  contentSection: content,
  bannerSection: banner,
  videosSection: videos,
  timelineSection: timeline,
  localSection: local,
  serviceCardsSection: serviceCards,
  featuredServicesSection: featuredServices,
  serviceListSection: serviceList,
  relatedServicesSection: (s, ctx) => relatedServices(ctx.path, {heading: s.heading,
    picks: bs(s.picks).map((x) => ({service: x.service, title: x.title, html: x.text?.length ? prose(x.text).replace(/^<p>|<\/p>$/g, '') : ''}))}),
  teamSection: team,
  doctorsSection: (s) => doctorsRail(s.heading || undefined, s.lead || undefined),
  jobsSection: jobs,
  directionsSection: directions,
  faqListSection: faqList,
  contactCardsSection: contactCards,
  contactFormSection: (s) => contactSection(s.heading || undefined),
  imageTextSection: imageText,
  bookingSection: booking,
  highlightsSection: highlights,
  areasSection: areas,
  textSection: text,
  sitemapSection: sitemap,
  ctaSection: (s) => finalCta(s.heading || undefined, s.text || undefined, s.image || undefined),
  // the homepage's own blocks (their content is merged with content/home.json before rendering)
  homeHeroSection: HOME_SECTIONS.hero,
  homeStagesSection: HOME_SECTIONS.stages,
  homeTbmSection: HOME_SECTIONS.tbm,
  homeServicesSection: HOME_SECTIONS.services,
  homeAboutSection: HOME_SECTIONS.about,
  homeLocalSection: HOME_SECTIONS.local,
  homeVisitSection: HOME_SECTIONS.visit,
  homeValuesSection: HOME_SECTIONS.values,
  homeDoctorsSection: HOME_SECTIONS.doctors,
  homeFeesSection: HOME_SECTIONS.fees,
  homeNewsSection: HOME_SECTIONS.news,
  homeFaqSection: HOME_SECTIONS.faq,
  homeFinalSection: HOME_SECTIONS.final,
  homeContactSection: HOME_SECTIONS.contact,
}

export const SECTION_TYPES = Object.keys(RENDER)

// a section whose photo was left empty shows a general clinic photo (the build swaps it if the page already shows it)
const FALLBACK_PHOTO = '/assets/img/family-beach.webp'
const NO_PHOTO = new Set(['relatedServicesSection', 'serviceCardsSection', 'featuredServicesSection', 'teamSection', 'doctorsSection', 'jobsSection',
  'directionsSection', 'contactCardsSection', 'contactFormSection', 'bookingSection', 'highlightsSection', 'areasSection', 'textSection', 'videosSection', 'timelineSection'])
const withPhoto = (s) => (NO_PHOTO.has(s._type) || s._type.startsWith('home') || s.image || (s._type === 'heroSection' && s.variant === 'plain') || (s._type === 'contentSection' && (['cards', 'text'].includes(s.variant) || s.noPhoto)) ? s : {...s, image: FALLBACK_PHOTO})

/** The main content of a page, from its sections in order. */
export function renderSections(sections, ctx) {
  return sections
    .filter((s) => RENDER[s._type])
    .map((s) => RENDER[s._type](withPhoto(s), ctx))
    .filter(Boolean)
    .join('\n')
}

export {unescape, fixLinks}
