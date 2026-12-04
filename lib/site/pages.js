// Build every page of the site.
//
// Content comes from content/live.json (extracted from the live WordPress site) and content/handmade.json
// (metadata for the hand-built homepage and fees page), or from Sanity when SANITY_READ_TOKEN is set.
// Each page keeps the live site's URL path (for example /about-us/) so existing links and rankings carry over.
import fs from 'node:fs'
import path from 'node:path'
import {e, escText, unescape, stripTags, cpLen, cpSlice, stripChars, titleCase, collapseBlankLines, pyJson, Pool} from './util.js'
import {baseSite} from './sitedata.js'
import {fetchContent, ptToBlocks, tel, plain, IMG, photoSrc} from './sanity.js'
import {homeMain, feesMain} from './templates.js'
import {
  S, setSite, autoSections, bookButtons, cleanText, contactSection, crumbs, doctorsRail, finalCta, fixLinks, h2, h3Groups, img,
  pageHero, prose, pullImages, qaItem, quickBar, relatedServices, sectionChecklist, splitSections, stripBooking, videoCard, ytId,
  hoursRows, titleText,
} from './render.js'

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
    const hrefs = [item.href, ...(item.children || []).map((c) => c.href)]
    if (hrefs.includes(section) || hrefs.includes(p)) {
      section = item.href
      break
    }
  }
  return section
}

/** Store a finished page: its main content (as the original template produced it) and its metadata. */
function write(p, {body, title, description, jsonld = null, preload = null, currentSection = null, imgPool = [], template = 'page'}) {
  const block = template === 'page' ? '\n' + body + '\n' : body
  let main = collapseBlankLines('<main id="main">\n' + block + '\n</main>')
  main = headingCase(main)
  if (template === 'page') main = dedupeImages(main, imgPool)
  PAGES.set(p, {
    path: p,
    main: main.slice('<main id="main">'.length, -'</main>'.length),
    // titles and descriptions are stored escaped, as they appear in the page source
    title: unescape(title || ''),
    description: unescape(description || ''),
    jsonld,
    preload,
    section: currentSection || sectionOf(p),
  })
}

const meta = (p) => ({title: titleOf(p, ''), description: e(CONTENT.get(p).description || '')})

/** A page setting edited in Sanity (hero, photos, extra text), or the value in code when there is none. */
function opt(p, field, fallback) {
  const v = CONTENT.get(p)?.opts?.[field]
  return v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) ? fallback : v
}

const blocks = (p) => CONTENT.get(p).blocks.map((b) => ({...b}))

/** Take the first n paragraphs as the hero lead; returns [leadHtml, remainingBlocks]. */
function leadFrom(bs, n = 1) {
  const lead = []
  const rest = []
  let taken = 0
  for (const b of bs) {
    if (b.t === 'p' && taken < n) {
      lead.push(b)
      taken += 1
    } else {
      rest.push(b)
    }
  }
  return [prose(lead), rest]
}

const P = (html) => ({t: 'p', html})
const UL = (...items) => ({t: 'ul', items})
const H = (text, level = 'h2') => ({t: level, text, html: text})

// ---------------------------------------------------------------- service pages

// the clinic's own photo of the ATBM screen replaces the live site's FotoFinder stock shot
const TBM_SWAP = {'/assets/img/live/2025-10-fotofinder.webp': ['/assets/img/tbm-atbm-nurse.webp', 'Sunstate nurse operating the FotoFinder total body mapping system']}

export const SERVICE_PAGES = {
  '/skin-checks/': {
    bg: '/assets/img/hero-skin.webp', chip: 'No referral needed', stmt_sat: '/assets/img/dermoscopy-mole.webp',
    pool: ['/assets/img/woman-sun-hat.webp', '/assets/img/video-mosaic-view.webp', '/assets/img/dermatoscope-arm.webp', '/assets/img/freckled-shoulder.webp'],
    crumb: [['Services', '/our-services/'], ['Skin Cancer Checks', null]],
    img_swap: {
      ...TBM_SWAP,
      // the live page used an allergy patch-test stock photo here
      '/assets/img/live/2026-06-2149140500.webp': ['/assets/img/man-sailing.webp', 'Man out on the bay in the Queensland sun'],
      '/assets/img/live/2026-06-65614.webp': ['/assets/img/skin-check-exam.webp', "GP examining a patient's shoulder with a dermatoscope"],
    },
  },
  '/total-body-mapping-victoria-point/': {
    bg: '/assets/img/video-body-imaging.webp', sat: '/assets/img/dermoscopy-mole.webp', chip: 'AI-assisted FotoFinder imaging',
    pool: ['/assets/img/video-mosaic-view.webp', '/assets/img/gp-reviewing-images.webp', '/assets/img/video-dermatoscope.webp', '/assets/img/video-atbm-device.webp', '/assets/img/phone-mole-photo.webp', '/assets/img/dermoscopy-mole.webp', '/assets/img/freckled-shoulder.webp', '/assets/img/dermatoscope-arm.webp'],
    crumb: [['Services', '/our-services/'], ['Total Body Mapping', null]],
    // the live page's blurry HotDoc screenshot reads poorly at this size
    img_swap: {'/assets/img/live/2026-06-tbm-instruct-1.webp': ['/assets/img/booking-phone.webp', 'Patient booking an appointment on her phone']},
  },
  '/ear-micro-suction/': {
    h1: 'Ear Micro Suction',
    bg: '/assets/img/hero-ear.webp', chip: 'Performed by specially trained GPs', stmt_sat: '/assets/img/svc-ear.webp',
    pool: ['/assets/img/live/2020-07-earwax-removal-is-benificial-for-hearning-health.webp', '/assets/img/visit-nurse.webp', '/assets/img/life-older.webp'],
    crumb: [['Services', '/our-services/'], ['Ear Micro Suction', null]],
    extra: [
      H('Signs of a wax build-up'),
      P('Ear wax protects the ear canal and usually clears on its own. Sometimes it builds up and causes symptoms such as:'),
      UL('A blocked or full feeling in the ear', 'Muffled or reduced hearing', 'Ringing in the ear', 'Ear discomfort or itching', 'Feeling slightly off balance'),
      P('If you have ear pain, discharge or sudden hearing loss, let reception know when you book so your GP can assess you first.'),
      H('What happens during ear micro suction'),
      P('1'), H('A look inside your ear', 'h3'), P('Your GP examines your ear canal with a microscope to see the wax and the eardrum clearly.'),
      P('2'), H('Gentle suction', 'h3'), P('A fine suction tube removes the wax under direct vision, without flushing water into the ear.'),
      P('3'), H('A final check', 'h3'), P('Your GP checks the ear canal and eardrum again and talks you through any follow-up you need.'),
    ],
  },
  '/iron-infusions/': {
    bg: '/assets/img/hero-iron.webp', chip: 'Experienced GPs and nurses',
    pool: ['/assets/img/iron-drip.webp', '/assets/img/visit-nurse.webp'],
    // the live stock shot of the same model in a cafe repeats the opening photo
    img_swap: {'/assets/img/live/2026-06-2149261141.webp': ['/assets/img/iron-blood-results.webp', 'GP going through blood test results with a patient']},
    crumb: [['Services', '/our-services/'], ['Iron Infusions', null]],
    extra: [
      H('Signs your iron may be low'),
      P('Low iron develops slowly, so many people get used to the symptoms. Common signs include:'),
      UL('Tiredness and lack of energy', 'Shortness of breath with everyday activity', 'Pale skin', 'Headaches or dizziness', 'Trouble concentrating'),
      P('A simple blood test ordered by your GP can check your iron levels. Read more in our article <a href="/feeling-tired-and-you-dont-know-why-it-could-be-iron-deficiency/">Feeling tired and you don’t know why? It could be iron deficiency</a>.'),
    ],
  },
  '/preventive-health/': {
    bg: '/assets/img/hero-preventive.webp', chip: 'Health assessments are bulk billed', stmt_sat: '/assets/img/svc-preventive.webp',
    pool: ['/assets/img/life-midlife.webp', '/assets/img/news-40s.webp', '/assets/img/life-older.webp', '/assets/img/visit-nurse.webp'],
    crumb: [['Services', '/our-services/'], ['Preventive Health', null]],
    extra: [
      H('Preventive care at Sunstate'),
      P('Our GPs and nurses offer a range of checks and screening to pick up risks early:'),
      UL('Free Health Screening for 45-49 year olds', 'Free annual Health checks for over 75 year olds', 'Screening for early risk of Vascular/ Heart disease with Arterial Brachial Index',
        'Spirometry', 'ECG’s', 'Skin cancer screening', 'Lifestyle modification', 'Weight loss advice'),
      P('Health assessments and Chronic Condition Management Plans are bulk billed Monday to Friday, 8am to 5pm. <a href="/fees/">See our fees</a>.'),
      H('Make a plan with your GP'),
      P('Book a longer appointment for a health assessment so your GP has time to review your history, check your blood pressure, weight and blood tests, and agree on the screening that suits your age and risk.'),
      P('Our article <a href="/preventive-healthcare-checklist-2021/">Preventive healthcare checklist</a> is a good place to start.'),
    ],
  },
  '/travel-medicine/': {
    bg: '/assets/img/svc-travel.webp', sat: '/assets/img/live/2026-06-1746.webp', chip: 'Book 6–8 weeks before you fly',
    pool: ['/assets/img/svc-immunisation.webp', '/assets/img/family-beach.webp', '/assets/img/visit-nurse.webp'],
    crumb: [['Services', '/our-services/'], ['Travel Medicine', null]],
    extra: [
      H('Plan your travel appointment'),
      P('See a GP 6–8 weeks before you fly, as some vaccines need time to work or need more than one dose.'),
      P('Bring along:'),
      UL('Your travel itinerary, including the countries and regions you are visiting', 'Your vaccination history, if you have it', 'A list of your current medications', 'Details of any health conditions you are managing'),
      P('Your GP can talk you through vaccinations, medications to take with you and how to stay well while you are away.'),
    ],
  },
  '/chronic-disease-management/': {
    h1: 'Chronic Disease Management',
    bg: '/assets/img/svc-chronic.webp', sat: '/assets/img/live/2026-03-people-managing-chronic-illness.webp', chip: 'Management plans are bulk billed',
    pool: ['/assets/img/life-older.webp', '/assets/img/news-chronic.webp', '/assets/img/hands.webp'],
    crumb: [['Services', '/our-services/'], ['Chronic Disease Management', null]],
    extra: [
      H('How we help you manage a chronic condition'),
      P('1'), H('A GP management plan', 'h3'), P('Your GP works with you to set goals for your condition and the care you need to reach them.'),
      P('2'), H('Team care arrangements', 'h3'), P('Our nurses coordinate your care with allied health professionals and specialists, including Medicare rebateable referrals where you are eligible.'),
      P('3'), H('Regular reviews', 'h3'), P('We review your plan regularly so your care keeps up with your health.'),
      P('Health assessments and Chronic Condition Management Plans are bulk billed Monday to Friday, 8am to 5pm. <a href="/fees/">See our fees</a>.'),
    ],
  },
}

/** Turn a run of short paragraphs (the live site's ✔ lists) into a list. */
function shortPList(bs) {
  const out = []
  let run = []
  const flush = () => {
    if (run.length >= 3) out.push({t: 'ul', items: run.map((b) => b.html.replace(/^✔\s*/, ''))})
    else out.push(...run)
    run = []
  }
  for (const b of bs) {
    const text = b.t === 'p' ? stripTags(b.html || '') : ''
    if (b.t === 'p' && (text.startsWith('✔') || (cpLen(text) < 140 && !/^\d$/.test(text.trim()) && !text.endsWith(':')))) {
      run.push(b)
    } else {
      flush()
      out.push(b)
    }
  }
  flush()
  return out
}

function videosSection(pairs, title = 'Questions answered on camera') {
  const [firstId, firstTitle] = pairs[0]
  const items = pairs
    .map(([vid, t], i) => `<li><button type="button"${i === 0 ? ' class="is-active"' : ''} data-video="${vid}"><img src="https://i.ytimg.com/vi/${vid}/mqdefault.jpg" alt="" loading="lazy"><span>${e(t)}</span></button></li>`)
    .join('')
  return `
<section class="videos" aria-labelledby="videos-title">
  <div class="wrap">
    <div class="videos__head">
      <div>
        <h2 id="videos-title" class="h2 h2--light">${e(title)}</h2>
        <p class="lead--light">Short videos from our team, filmed at the practice.</p>
      </div>
      <a class="videos__channel" href="https://www.youtube.com/@SunstateFamilyPracticeandSkinC" target="_blank" rel="noopener">More on our YouTube channel</a>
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

/** Opening statement: large text beside a layered photo pair. */
function statement(leadBlocks, image, sat = null) {
  const [imgs, bs] = pullImages(stripBooking(leadBlocks))
  const pic = imgs.length ? imgs[0].src : image
  const satHtml = sat ? `<figure class="stmt__sat reveal-img">${img(sat)}</figure>` : ''
  return `
<section class="stmt">
  <div class="wrap stmt__grid">
    <div class="stmt__copy">${prose(bs)}</div>
    <div class="stmt__media">
      <figure class="stmt__img reveal-img">${img(pic)}</figure>
      ${satHtml}
    </div>
  </div>
</section>`
}

function buildService(p, cfg) {
  const c = CONTENT.get(p)
  let bs = blocks(p)
  // drop the live page's own H1 and "On this page" contents list
  bs = bs.filter((b) => !(b.t === 'h1' && cleanText(b.text) === cleanText(c.h1 || '')))
  bs = bs.filter((b) => !(b.t === 'p' && ['On this page', 'What Is a Skin Check?Who', 'Skin Monitoring TechnologyWhy'].some((s) => stripTags(b.html).startsWith(s))))
  // the hand-written additions are part of the page text once it comes from Sanity
  if (!c.fromSanity) bs = [...bs, ...(cfg.extra || []).map((b) => ({...b}))]
  for (const b of bs) {
    if (b.t === 'img' && cfg.img_swap?.[b.src]) [b.src, b.alt] = cfg.img_swap[b.src]
  }
  const o = (f, d) => opt(p, f, d)
  const h1 = o('heroTitle', cfg.h1 || cleanText(c.h1 || ''))
  const bg = o('heroImage', cfg.bg)
  const poolImgs = o('photos', cfg.pool)
  let [intro, sections] = splitSections(bs)
  let kicker = cfg.kicker || null
  // "At Sunstate Family Practice" opens most service pages: it becomes the hero kicker and lead
  if (sections.length && sections[0].title === 'At Sunstate Family Practice') {
    kicker = 'At Sunstate Family Practice'
    intro = [...intro, ...sections.shift().blocks]
  }
  if (!intro.length && sections.length && p === '/total-body-mapping-victoria-point/') {
    kicker = sections[0].title
    intro = sections.shift().blocks
  }
  intro = stripBooking(intro)
  const [leadHtml, rest] = leadFrom(intro, 1)
  const body = [pageHero(h1, leadHtml, bg, cfg.crumb, {chip: o('heroPill', cfg.chip), kicker}), quickBar()]
  const pool = new Pool(poolImgs)
  const [, restText] = pullImages(rest)
  if (restText.some((b) => ['p', 'ul', 'ol'].includes(b.t))) {
    const image = pool.next()
    body.push(statement(rest, image, o('statementSidePhoto', cfg.stmt_sat) || pool.next()))
  }
  // pull video playlists and the closing "Ready to get started" block out of the flow
  let closing = null
  const flow = []
  for (const sec of sections) {
    const title = titleText(sec.title)
    const vids = []
    const kept = []
    let pending = null
    for (const b of sec.blocks) {
      if (b.t === 'ul' && b.items.length === 1) {
        pending = stripTags(b.items[0]).trim()
        continue
      }
      if (b.t === 'video' && ytId(b.src)) {
        vids.push([ytId(b.src), pending || 'Watch the video'])
        pending = null
        continue
      }
      kept.push(b)
    }
    if (title.toLowerCase().startsWith('ready to get started')) {
      closing = [title, stripTags(kept.find((b) => b.t === 'p')?.html ?? '')]
      continue
    }
    const lower = title.toLowerCase()
    sec.blocks = lower.startsWith('before you come in') || lower.startsWith('why people choose') ? shortPList(kept) : kept
    flow.push(sec)
    if (vids.length) flow.push({videos: vids})
  }
  let chunk = []
  for (const sec of flow) {
    if (sec.videos) {
      body.push(autoSections(chunk, pool))
      chunk = []
      body.push(videosSection(sec.videos))
    } else {
      chunk.push(sec)
    }
  }
  body.push(autoSections(chunk, pool))
  body.push(relatedServices(p))
  body.push(closing ? finalCta(closing[0], closing[1]) : finalCta())
  write(p, {body: body.join('\n'), preload: bg, imgPool: poolImgs, ...meta(p)})
}

// ---------------------------------------------------------------- suburb pages

const TRANSPORT_ICONS = {
  driving: '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6zm2.2-1h9.6l-1-3H8.2l-1 3zM7.5 14a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  bus: '<path d="M6 3h12a2 2 0 0 1 2 2v11a2 2 0 0 1-1 1.7V20a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H9v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2.3A2 2 0 0 1 4 16V5a2 2 0 0 1 2-2zm0 3v5h12V6H6zm1.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  taxi: '<path d="M9 3h6l1 2h1.6a2 2 0 0 1 1.9 1.5L21 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l1.5-4.5A2 2 0 0 1 6.4 5H8l1-2zM6.2 10h11.6l-1-3H7.2l-1 3z"/>',
  cycling: '<path d="M15.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm5.8-10.4L13.3 8l.8.8A6.9 6.9 0 0 0 19 11V9a5 5 0 0 1-3.6-1.5l-1.9-1.9a2 2 0 0 0-2.8 0L7.4 8.9a2 2 0 0 0 0 2.8L10 14v5h2v-6.2l-2.2-2.7zM19 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/>',
}

function transportIcon(title) {
  const t = title.toLowerCase()
  const key = t.includes('bus') || t.includes('shopper') ? 'bus' : t.includes('taxi') || t.includes('rideshare') ? 'taxi' : t.includes('cycl') ? 'cycling' : 'driving'
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${TRANSPORT_ICONS[key]}</svg>`
}

const MAP_EMBED = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1768.0!2d153.2947133!3d-27.5854425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b91661470a43153%3A0xec03dae4c86b0ad7!2sSunstate%20Family%20Practice%20-%20Skin%20Cancer%20Clinic%20Victoria%20Point!5e0!3m2!1sen!2sau!4v1795000000000!5m2!1sen!2sau'

function buildSuburb(p) {
  const slug = p.replace(/^\/+|\/+$/g, '')
  const sub = S.SUBURBS[slug]
  // the five services the live suburb pages list, skin checks first as the large card
  const suburbServices = ['/skin-checks/', '/ear-micro-suction/', '/iron-infusions/', '/preventive-health/', '/travel-medicine/'].map((h) => S.SERVICES.find((x) => x.href === h))
  const [, sections] = splitSections(blocks(p))
  const access = sections[0]
  const services = sections.find((s) => s.title === 'Our Services')
  const getting = sections.find((s) => titleText(s.title).startsWith('Getting here'))
  const gettingTitle = titleText(getting.title)
  const [leadHtml, rest] = leadFrom(access.blocks, 1)
  const o = (f, d) => opt(p, f, d)
  const hero = o('heroImage', sub.img)
  const body = [
    pageHero(o('heroTitle', `Doctors near ${sub.name}`), leadHtml, hero, [[`${sub.name} doctors`, null]], {chip: o('heroPill', `Patients from ${sub.name} welcome`), kicker: titleText(access.title)}),
    quickBar(),
  ]
  if (rest.length) body.push(statement(rest, o('statementPhoto', '/assets/img/reception.webp')))
  // services: the live copy plus links to each service page
  const svcLead = prose(services.blocks.filter((b) => b.t === 'p'))
  const cards = suburbServices
    .map((s) => `<li class="rel"><a href="${s.href}">${img(s.img)}<span class="rel__body"><strong>${e(s.name)}</strong><span>${e(s.summary)}</span></span></a></li>`)
    .join('')
  body.push(`
<section class="ps svc-grid">
  <div class="wrap">
    <div class="ps-head">${h2(services.title)}<div class="ps-head__lead">${svcLead}</div></div>
    <ul class="svc-grid__list">${cards}</ul>
    <p class="ps-after"><a class="textlink" href="/our-services/">See all services</a></p>
  </div>
</section>`)
  body.push(doctorsRail())
  // getting here: each h3 transport option becomes a card
  const [lead, groups] = h3Groups(getting.blocks)
  let tail = []
  if (groups.length) {
    const last = groups[groups.length - 1][1]
    // paragraphs after the last option that are not about it (journey planner, booking line) move below the cards
    while (last.length && last[last.length - 1].t === 'p' && /Journey Planner|make an appointment/i.test(last[last.length - 1].html)) tail.unshift(last.pop())
  }
  tail = stripBooking(tail).filter((b) => !b.html.toLowerCase().includes('make an appointment'))
  const tcards = groups.map(([t, bl]) => `<article class="tcard"><span class="tcard__icon">${transportIcon(t)}</span><h3>${e(t)}</h3>${prose(bl)}</article>`).join('')
  const origin = sub.name.replaceAll(' ', '+') + '+QLD'
  body.push(`
<section class="ps getting">
  <div class="wrap">
    <div class="getting__top">
      <div class="ps-head">${h2(gettingTitle)}<div class="ps-head__lead">${prose(lead)}</div>
        <a class="btn btn--plum" href="https://www.google.com/maps/dir/?api=1&amp;origin=${origin}&amp;destination=Sunstate+Family+Practice+-+Skin+Cancer+Clinic+Victoria+Point" target="_blank" rel="noopener">Directions from ${e(sub.name)}</a>
      </div>
      <figure class="getting__map"><iframe title="Map of Sunstate Family Practice, 127 Link Road, Victoria Point" src="${MAP_EMBED}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></figure>
    </div>
    <div class="tcards">${tcards}</div>
    ${tail.length ? `<div class="ps-after">${prose(tail)}</div>` : ''}
  </div>
</section>`)
  body.push(finalCta(o('closingTitle', `See a GP close to ${sub.name}`), o('closingText', 'To make an appointment call the clinic or Book Online.'), hero))
  write(p, {body: body.join('\n'), preload: hero, ...meta(p)})
}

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
  write(p, {body, currentSection: '/our-team/', ...meta(p)})
}

function buildTeam() {
  const p = '/our-team/'
  const bs = blocks(p)
  const h2b = bs.find((b) => b.t === 'h2')
  const intro = bs.find((b) => b.t === 'p')
  const cards = S.DOCTORS.map(
    (d) =>
      `<li class="mate"><a class="mate__link" href="${d.href}">${img(d.img, '')}<div><h3>${e(d.name)}</h3>${d.quals ? `<p class="mate__quals">${e(d.quals)}</p>` : ''}<p>${e(d.interest)}</p><p class="mate__days">${e(d.days)}</p>${d.note && !d.days.includes('leave') ? `<p class="mate__note">${e(d.note)}</p>` : ''}</div></a></li>`,
  ).join('')
  const o = (f, d) => opt(p, f, d)
  const hero = o('heroImage', '/assets/img/team.webp')
  const body = `
${pageHero(o('heroTitle', 'Doctors'), prose([intro]), hero, [['Doctors', null]], {chip: o('heroPill', 'A GP training practice since 2009')})}
<section class="ps team-page">
  <div class="wrap">
    <div class="ps-head">
      <h2 class="h2">${e(cleanText(h2b.text))}</h2>
      <div class="ps-head__lead"><p>${e(o('introText', 'Choose your doctor when you book online. Every GP at Sunstate shares our passion for long term preventative health care, and many trained here under Dr Ganter before returning to the practice.'))}</p></div>
    </div>
    <ul class="team team--page">${cards}</ul>
  </div>
</section>
<section class="ps ps--band">
  <div class="ps-band__bg" aria-hidden="true">${img(o('bandImage', '/assets/img/clinic-hallway.webp'))}</div>
  <div class="wrap"><div class="ps-band__card">
    <h2 class="h2">${e(o('bandTitle', 'RACGP GP registrar training practice'))}</h2>
    <p>${e(o('bandText', 'Sunstate Family practice & Skin Cancer Clinic is proud to be a GP training practice, supporting young doctors in the ways of being a good doctor.'))}</p>
    <a class="textlink" href="/about-us/">About Sunstate</a>
  </div></div>
</section>
${finalCta()}`
  write(p, {body, preload: hero, ...meta(p)})
}

// ---------------------------------------------------------------- about

/** The live About and booking pages use ALL-CAPS paragraphs as headings. */
function capsSections(bs) {
  const intro = []
  const secs = []
  let cur = null
  for (const b of bs) {
    const text = b.t === 'p' ? unescape(stripTags(b.html || '')).trim() : ''
    if (b.t === 'p' && text && text.toUpperCase() === text && cpLen(text) < 60 && /[A-Z]/.test(text)) {
      const title = titleCase(text).replaceAll('Racgp', 'RACGP').replaceAll('Gp ', 'GP ')
      cur = {title, blocks: []}
      secs.push(cur)
    } else if (cur === null) {
      intro.push(b)
    } else {
      cur.blocks.push(b)
    }
  }
  return [intro, secs]
}

// the About page's story and section photos, as first published
export const ABOUT = {
  photos: ['/assets/img/clinic-hallway.webp', '/assets/img/visit-nurse.webp', '/assets/img/team.webp', '/assets/img/reception-question.webp', '/assets/img/hands.webp'],
  timeline: [
    {year: '1993', title: 'Dr Ganter graduates', text: 'After graduating from the University of Queensland, Dr Andrew Ganter works at Greenslopes and Gold Coast Hospitals, then runs his own practice in Gladstone for 10 years.'},
    {year: '2009', title: 'Sunstate opens', text: 'Dr Andrew and Helen Ganter establish Sunstate Family Practice on 1 September 2009, offering quality GP care to patients and a supportive practice for other GPs.'},
    {year: '2024', title: 'A renovated home', text: 'In November 2024 we moved into a renovated building with more consulting rooms and treatment areas.'},
    {year: 'Today', title: 'A training practice', text: 'Many of the registrars Dr Ganter has supervised have returned to work at Sunstate as part of our growing team.'},
  ],
}

function buildAbout() {
  const p = '/about-us/'
  const bs = blocks(p).filter((b) => b.t !== 'img')
  const [intro, secs] = capsSections(bs)
  const [leadHtml, rest] = leadFrom(intro, 1)
  const suburbsI = rest.findIndex((b) => b.t === 'p' && b.html.includes('surrounding communities'))
  const before = rest.slice(0, suburbsI)
  const area = rest.slice(suburbsI)
  const o = (f, d) => opt(p, f, d)
  const pool = new Pool(o('photos', ABOUT.photos))
  const hero = o('heroImage', '/assets/img/clinic-hallway.webp')
  const events = o('timeline', ABOUT.timeline)
    .map((x) => `      <li><span class="timeline__year">${e(x.year)}</span><div><h3>${e(x.title)}</h3><p>${e(x.text)}</p></div></li>\n`)
    .join('')
  const timeline = `
<section class="ps timeline-sec ps--mist">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(o('timelineTitle', 'Our story'))}</h2><div class="ps-head__lead"><p>${e(o('timelineLead', 'From one doctor to a team of GPs caring for multi-generational Redlands families.'))}</p></div></div>
    <ol class="timeline">
${events}    </ol>
  </div>
</section>`
  const areaList = area.find((b) => b.t === 'ul')
  const links = {Thornlands: 'thornlands-doctors', Cleveland: 'cleveland-doctors', 'Redland Bay': 'redland-bay-doctors', Sheldon: 'sheldon-doctors',
    Capalaba: 'capalaba-doctors', 'Alexandra Hills': 'alexandra-hills-doctors', 'Wellington Point': 'wellington-point-doctors'}
  // the live items carry their own links to the old domain, so link the plain suburb name instead
  const names = areaList.items.map((i) => stripTags(i).trim())
  const chips = names.map((n) => (links[n] ? `<li><a href="/${links[n]}/">${e(n)}</a></li>` : `<li><span>${e(n)}</span></li>`)).join('')
  const body = [
    pageHero(o('heroTitle', 'About Sunstate Family Practice'), leadHtml, hero, [['About Us', null]], {chip: o('heroPill', 'AGPAL accredited')}),
    quickBar(),
    statement(before, o('statementPhoto', '/assets/img/reception.webp'), o('statementSidePhoto', '/assets/img/visit-nurse.webp')),
    timeline,
    `
<section class="local" aria-labelledby="local-title">
  <div class="local__bg" aria-hidden="true">${img(o('localImage', '/assets/img/coochiemudlo-aerial.webp'))}</div>
  <div class="wrap local__inner">
    <div class="local__copy">
      <h2 id="local-title" class="h2 h2--light local__title">${e(o('localTitle', 'Caring for the Redlands'))}</h2>
      ${prose(area.filter((b) => b.t === 'p'))}
      <ul class="suburb-chips">${chips}</ul>
    </div>
    <figure class="local__sat">${img(o('localSidePhoto', '/assets/img/jetty-victoria-point.webp'), o('localSidePhotoAlt', 'Victoria Point jetty at sunrise'))}<figcaption><strong>${e(o('captionTitle', 'From the mainland to the bay islands'))}</strong><span class="suburbs">${e(o('captionText', 'Patients also join us from Mount Cotton, Ormiston, Birkdale, Cornubia, Carbrook, and Coochiemudlo, Macleay, Karragarra, Lamb and Russell Islands.'))}</span></figcaption></figure>
  </div>
</section>`,
  ]
  body.push(autoSections(secs, pool, true))
  body.push(doctorsRail())
  body.push(finalCta())
  write(p, {body: body.join('\n'), preload: hero, ...meta(p)})
}

// ---------------------------------------------------------------- services hub

function buildServicesHub() {
  const p = '/our-services/'
  const bs = blocks(p)
  const title = cleanText(bs.find((b) => b.t === 'h2').text)
  const intro = bs.filter((b) => b.t === 'p')[0]
  const items = bs.find((b) => b.t === 'ul').items
  const feature = S.SERVICES.map(
    (s) =>
      `<li class="hubcard"><a href="${s.href}"><figure>${img(s.img)}</figure><div><h3>${e(s.name)}</h3><p>${e(s.summary)}</p><span class="hubcard__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></a></li>`,
  ).join('')
  const linkmap = {'Total Body Mapping (TBM)': '/total-body-mapping-victoria-point/', 'Skin cancer screening': '/skin-checks/', 'Iron Infusion': '/iron-infusions/',
    'Microscopic ear suction': '/ear-micro-suction/', 'Management of chronic disease': '/chronic-disease-management/', 'Preventative Health': '/preventive-health/',
    'Travel health & Immunisations': '/travel-medicine/', 'Skin cancer treatments': '/skin-checks/'}
  const chip = (i) => {
    const text = unescape(stripTags(i)).trim()
    return linkmap[text] ? `<li><a href="${linkmap[text]}">${e(text)}</a></li>` : `<li><span>${fixLinks(i)}</span></li>`
  }
  const chips = items.map(chip).join('')
  const o = (f, d) => opt(p, f, d)
  const body = `
${pageHero(o('heroTitle', 'Our Services'), prose([intro]), o('heroImage', '/assets/img/hero-children.webp'), [['Our Services', null]], {chip: o('heroPill', 'Care for every stage of life'), kicker: title})}
${quickBar()}
<section class="ps hub">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(o('introTitle', 'Featured services'))}</h2><div class="ps-head__lead"><p>${e(o('introText', 'Learn more about the services our patients ask about most.'))}</p></div></div>
    <ul class="hub__grid">${feature}</ul>
  </div>
</section>
<section class="ps ps--mist allsvc">
  <div class="wrap allsvc__grid">
    <div>
      <h2 class="h2">${e(title)}</h2>
      <p>${e(o('listIntro', 'We provide all General Medical advice and treatment, including:'))}</p>
      <figure class="allsvc__img reveal-img">${img(o('statementPhoto', '/assets/img/life-baby.webp'))}</figure>
    </div>
    <ul class="allsvc__list">${chips}</ul>
  </div>
</section>
${doctorsRail()}
${finalCta(o('closingTitle', 'Book an appointment'), o('closingText', 'To make an appointment call the clinic or Book Online.'))}`
  write(p, {body, ...meta(p)})
}

// ---------------------------------------------------------------- FAQs

function buildFaqs() {
  const p = '/faqs/'
  const bs = blocks(p)
  const ps = bs.filter((b) => b.t === 'p')
  const qas = bs.filter((b) => b.t === 'qa' && b.a.length)
  const anchors = {'What are the practice fees?': 'bulkbill'}
  const items = qas.map((q, i) => {
    const aid = q.anchor ?? anchors[cleanText(q.q)] ?? ''
    return qaItem(q, i === 0).replace('<details', `<details data-faq${aid ? ` id="${aid}"` : ''}`)
  })
  const extra = [
    {t: 'qa', q: 'Do you have female doctors?', a: [P('Yes. Many of our GPs are women, including doctors with interests in women’s health, antenatal care and children’s health. You can choose your doctor when you book online.')]},
    {t: 'qa', q: 'Do you bulk bill?', a: [P('Sunstate Family Practice is a private billing practice. Children 12 years and under are bulk billed for standard GP consultations between 8am and 5pm Monday to Friday, excluding telehealth. DVA Gold Card holders are bulk billed, as are health assessments, Chronic Condition Management Plans, home medication reviews and immunisations. <a href="/fees/">See our fees</a>.')]},
  ]
  // these two are FAQ documents in Sanity; the repo's FAQ content predates them
  if (CONTENT.get(p).faqsFromSanity) extra.length = 0
  else {
    items.push(qaItem(extra[0]).replace('<details', '<details data-faq id="femaledoctors"'))
    items.splice(1, 0, qaItem(extra[1]).replace('<details', '<details data-faq'))
  }
  const o = (f, d) => opt(p, f, d)
  const [imgA, imgB] = o('photos', ['/assets/img/reception-question.webp', '/assets/img/life-older.webp'])
  const body = `
${pageHero(o('heroTitle', 'Frequently Asked Questions'), prose(ps.slice(0, 1)), o('heroImage', '/assets/img/reception-question.webp'), [['FAQs', null]], {chip: o('heroPill', `Call us on ${S.PHONE}`)})}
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
      ${prose(ps.slice(1))}
    </div>
    <div class="faq__media" aria-hidden="true">
      <img class="faq__img faq__img--a" src="${e(imgA)}" alt="" loading="lazy">
      <img class="faq__img faq__img--b" src="${e(imgB || imgA)}" alt="" loading="lazy">
    </div>
  </div>
</section>
${finalCta()}`
  const jsonld = pyJson({'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [...qas, ...extra].map((q) => ({
    '@type': 'Question', name: cleanText(q.q), acceptedAnswer: {'@type': 'Answer', text: unescape(stripTags(prose(q.a)))},
  }))}, 1)
  write(p, {body, jsonld, ...meta(p)})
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
      <p class="ncard__meta"><span class="ncard__topic">${e(S.TOPICS[post.topic])}</span><time datetime="${dateIso(post.date)}">${dateLabel(post.date)}</time></p>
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
  const topic = S.TOPICS[post.topic]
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
  const jsonld = pyJson({'@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.h1, datePublished: post.published ?? null,
    dateModified: post.modified ?? null, author: {'@type': 'Organization', name: 'Sunstate Family Practice & Skin Cancer Clinic'}})
  write(p, {body, jsonld, currentSection: '/news/', preload: feat, ...meta(p)})
}

// ---------------------------------------------------------------- contact, booking, careers, feedback, legal

function buildContact() {
  const p = '/contact-us/'
  // Christmas 2020 holiday hours are out of date and are left out
  const bs = blocks(p).filter((b) => !(b.t === 'ul' && /December|January/.test(b.items.join(' '))))
  const rightsI = bs.findIndex((b) => b.t === 'p' && b.html.includes('Your Rights'))
  const headPs = bs.slice(0, rightsI).filter((b) => b.t === 'p')
  const rights = bs.slice(rightsI).filter((b) => ['p', 'ul'].includes(b.t))
  const h2Book = bs.find((b) => b.t === 'h2')
  const body = `
${pageHero(opt(p, 'heroTitle', 'Contact Us'), fixLinks(h2Book.html).replaceAll('<strong>', '<p>').replaceAll('</strong>', '</p>'), opt(p, 'heroImage', '/assets/img/reception-question.webp'), [['Contact Us', null]], {chip: opt(p, 'heroPill', 'Book online any time')})}
${quickBar()}
<section class="ps contact-cards">
  <div class="wrap cc-grid">
    <article class="cc"><h2>Call or visit</h2>${prose(headPs)}</article>
    <article class="cc cc--plum"><h2>Consulting hours</h2>
      <table class="hours hours--light" data-hours>${hoursRows()}</table>
      <p>${e(S.HOURS_NOTE)}</p>
    </article>
    <figure class="cc cc--map"><iframe title="Map of Sunstate Family Practice, 127 Link Road, Victoria Point" src="${MAP_EMBED}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></figure>
  </div>
</section>
${contactSection('Send us a message')}
<section class="ps rights">
  <div class="wrap rights__grid">
    <figure class="rights__img reveal-img">${img(opt(p, 'statementPhoto', '/assets/img/hands.webp'))}</figure>
    <div class="rights__copy"><h2 class="h2">Your Rights</h2>${prose(rights).replaceAll('<strong>Your Rights</strong><br>', '')}</div>
  </div>
</section>`
  write(p, {body, ...meta(p)})
}

function buildAppointment() {
  const p = '/make-an-appointment/'
  const bs = blocks(p)
  const h2b = bs.find((b) => b.t === 'h2')
  const ps = bs.filter((b) => b.t === 'p')
  const links = bs.find((b) => b.t === 'ul')
  const afterLinks = bs.slice(bs.indexOf(links) + 1)
  const [, secs] = capsSections(afterLinks)
  const o = (f, d) => opt(p, f, d)
  const pool = new Pool(o('photos', ['/assets/img/visit-frontdesk.webp', '/assets/img/clinic-hallway.webp', '/assets/img/life-older.webp', '/assets/img/reception.webp', '/assets/img/team.webp']))
  const body = `
${pageHero(o('heroTitle', cleanText(h2b.text)), prose(ps.slice(0, 1)), o('heroImage', '/assets/img/booking-phone.webp'), [['Book an Appointment', null]], {chip: o('heroPill', 'New patients welcome')})}
<section class="ps booking">
  <div class="wrap booking__grid">
    <div class="booking__widget">
      ${prose(ps.slice(1, 2))}
      <iframe title="Book an appointment with Sunstate Family Practice on HotDoc" src="${S.HOTDOC}" width="100%" height="800" loading="lazy" data-hotdoc-widget="iframe"></iframe>
    </div>
    <aside class="booking__side">
      <div class="doc-card">
        <h3>Useful links</h3>
        ${prose([links])}
      </div>
      <div class="doc-card doc-card--plum">
        <h3>Prefer to call?</h3>
        <p>Our reception team can book you in on <a href="${S.TEL}">${S.PHONE}</a>.</p>
      </div>
    </aside>
  </div>
</section>
${autoSections(secs, pool)}
${finalCta()}`
  write(p, {body, ...meta(p)})
}

function buildCareers() {
  const p = '/careers/'
  const jobs = []
  let cur = null
  for (const b of blocks(p)) {
    if (b.t === 'h3') {
      cur = {title: cleanText(b.text), blocks: []}
      jobs.push(cur)
    } else if (cur && b.t !== 'img') {
      cur.blocks.push(b)
    }
  }
  const isUpper = (s) => s.toUpperCase() === s && s.toLowerCase() !== s
  const cards = jobs
    .map(
      (j) => `<article class="job"><div class="job__head"><span class="job__tag">Now hiring</span><h3>${e(isUpper(j.title) ? titleCase(j.title) : j.title)}</h3></div>
<details><summary>Read the role description</summary><div class="acc__body">${prose(j.blocks)}</div></details>
<a class="btn btn--green" href="mailto:manager@sunstatefamilypractice.com.au?subject=${e(j.title)}%20application">Apply by email</a></article>`,
    )
    .join('')
  const o = (f, d) => opt(p, f, d)
  const body = `
${pageHero(o('heroTitle', 'Careers'), `<p>${e(o('heroText', 'Join a supportive GP training practice in Victoria Point. View current opportunities for doctors, nurses and reception staff at Sunstate Family Practice.'))}</p>`, o('heroImage', '/assets/img/careers-nurse.webp'), [['Careers', null]], {chip: o('heroPill', 'RACGP training practice')})}
<section class="ps jobs">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(o('introTitle', 'Current opportunities'))}</h2><div class="ps-head__lead"><p>${e(o('introText', 'Sunstate was established in 2009 and has grown into a thriving general practice. We are committed to nurturing a friendly, relaxed and professional team culture.'))}</p></div></div>
    <div class="jobs__grid">${cards}</div>
  </div>
</section>
<section class="ps ps--band">
  <div class="ps-band__bg" aria-hidden="true">${img(o('bandImage', '/assets/img/team.webp'))}</div>
  <div class="wrap"><div class="ps-band__card">
    <h2 class="h2">${e(o('bandTitle', 'Don’t see your role?'))}</h2>
    <p>${e(o('bandText', 'We’re always happy to hear from doctors, nurses and administration staff who share our values. Send your CV to our Practice Manager.'))}</p>
    <a class="btn btn--plum" href="mailto:manager@sunstatefamilypractice.com.au">Email the Practice Manager</a>
  </div></div>
</section>`
  write(p, {body, ...meta(p)})
}

function buildFeedback() {
  const p = '/patient-feedback-survey/'
  const bs = blocks(p)
  const title = cleanText(bs.find((b) => b.t === 'h2').text)
  const intro = bs.filter((b) => b.t === 'p')[0]
  // split by h3, and the improve section by h4
  const parts = []
  let cur = null
  for (const b of bs) {
    if (b.t === 'h3') {
      cur = {title: cleanText(b.text), blocks: []}
      parts.push(cur)
    } else if (cur) {
      cur.blocks.push(b)
    }
  }
  const [improve, well, welcome] = parts
  const areas = []
  const leadImp = []
  let a = null
  for (const b of improve.blocks) {
    if (b.t === 'h4') {
      a = {title: cleanText(b.text), blocks: []}
      areas.push(a)
    } else if (a) {
      a.blocks.push(b)
    } else {
      leadImp.push(b)
    }
  }
  const o = (f, d) => opt(p, f, d)
  const icons = o('photos', ['/assets/img/doctors/chau-vu.webp', '/assets/img/visit-frontdesk.webp', '/assets/img/reception.webp'])
  const areaHtml = areas.map((x, i) => `<article class="fb-area"><figure>${img(icons[i % icons.length])}</figure><div><h4>${e(x.title)}</h4>${prose(x.blocks)}</div></article>`).join('')
  const ofType = (sec, t) => sec.blocks.filter((b) => b.t === t)
  const body = `
${pageHero(o('heroTitle', title), prose([intro]), o('heroImage', '/assets/img/reception-question.webp'), [['About', '/about-us/'], ['Patient Feedback', null]], {chip: o('heroPill', 'Thank you for your feedback')})}
<section class="ps fb-well">
  <div class="wrap fb-well__grid">
    <div><h2 class="h2">${e(well.title)}</h2>${prose(ofType(well, 'p').slice(0, 1))}</div>
    <div class="fb-well__card">${prose(ofType(well, 'ul'), true)}${prose(ofType(well, 'p').slice(1))}</div>
  </div>
</section>
<section class="ps ps--mist">
  <div class="wrap">
    <div class="ps-head"><h2 class="h2">${e(improve.title)}</h2>${prose(leadImp)}</div>
    <div class="fb-areas">${areaHtml}</div>
  </div>
</section>
${sectionChecklist(welcome.title, prose(ofType(welcome, 'p').slice(0, 2)), prose(ofType(welcome, 'ul'), true), prose(ofType(welcome, 'p').slice(2)), o('statementPhoto', '/assets/img/hands.webp'))}
${finalCta()}`
  write(p, {body, currentSection: '/about-us/', ...meta(p)})
}

function buildLegal(p, h1) {
  h1 = opt(p, 'heroTitle', h1)
  let bs = blocks(p)
  if (bs.length && bs[0].t === 'h2') bs = bs.slice(1)
  const body = `
<section class="news-hero legal-hero">
  <div class="wrap">
    ${crumbs([[h1, null]])}
    <h1 class="phero__title">${e(h1)}</h1>
  </div>
</section>
<section class="ps legal">
  <div class="wrap"><div class="legal__body prose">${prose(bs)}</div></div>
</section>`
  write(p, {body, ...meta(p)})
}

// ---------------------------------------------------------------- Sanity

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

  if (data.fees) {
    for (const key of Object.keys(FEES)) FEES[key] = data.fees[key] || (Array.isArray(FEES[key]) ? [] : '')
  }

  if (data.doctors?.length) {
    S.DOCTORS = data.doctors.filter((d) => d.slug).map((d) => ({
      slug: d.slug, name: d.name, quals: d.qualifications || '', role: d.role || '',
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
    }
  }

  for (const pg of data.pages || []) {
    const page = CONTENT.get(pg.path)
    if (!page) continue
    page.fromSanity = true
    page.blocks = ptToBlocks(pg.body)
    if (pg.seoTitle) page.title = pg.seoTitle
    if (pg.seoDescription) page.description = pg.seoDescription
    page.opts = pageOpts(pg)
    const svc = S.SERVICES.find((x) => x.href === pg.path)
    if (svc) {
      svc.name = pg.cardTitle || svc.name
      svc.summary = pg.cardText || svc.summary
      svc.img = page.opts.cardImage || svc.img
    }
  }
  if (data.home) HOME = mergeHome(HOME, data.home)
  if (data.home?.seoTitle) HANDMADE.home = {...HANDMADE.home, title: data.home.seoTitle}
  if (data.home?.seoDescription) HANDMADE.home = {...HANDMADE.home, description: data.home.seoDescription}

  if (data.faqs?.length) {
    const page = CONTENT.get('/faqs/')
    page.blocks = [...page.blocks.filter((b) => b.t !== 'qa'), ...data.faqs.map((q) => ({t: 'qa', q: q.question, a: ptToBlocks(q.answer), anchor: q.anchor || ''}))]
    page.faqsFromSanity = true
  }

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
        published: p.publishedAt, modified: p._updatedAt, summary,
        featured: p.image ? p.image + IMG : null,
        homeImage: photoSrc(p.homeImage, '?w=900&fit=max&auto=format'),
      })
    }
  }
}

const PHOTO_FIELDS = ['heroImage', 'statementPhoto', 'statementSidePhoto', 'bandImage', 'localImage', 'localSidePhoto', 'cardImage']
const TEXT_FIELDS = ['heroTitle', 'heroPill', 'heroText', 'introTitle', 'introText', 'listIntro', 'bandTitle', 'bandText', 'timelineTitle', 'timelineLead',
  'localTitle', 'captionTitle', 'captionText', 'closingTitle', 'closingText']

/** A page document's settings, with photos resolved to addresses. */
function pageOpts(pg) {
  const o = {}
  for (const f of TEXT_FIELDS) if (pg[f]) o[f] = pg[f]
  for (const f of PHOTO_FIELDS) {
    const src = photoSrc(pg[f], f === 'heroImage' || f === 'localImage' || f === 'bandImage' ? '?w=2000&fit=max&auto=format' : IMG)
    if (src) o[f] = src
  }
  if (pg.localSidePhoto?.alt) o.localSidePhotoAlt = pg.localSidePhoto.alt
  o.photos = (pg.photos || []).map((x) => photoSrc(x)).filter(Boolean)
  o.timeline = (pg.timeline || []).filter((x) => x.title).map((x) => ({year: x.year || '', title: x.title, text: x.text || ''}))
  return o
}

// homepage fields holding paragraphs (rich text in Sanity, HTML in content/home.json)
const HOME_RICH = new Set(['body', 'minutesText', 'intro', 'answer'])

/** Lay the homePage document over the defaults in content/home.json, field by field. */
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
  PAGES = new Map()
  setSite(baseSite())
  const data = await fetchContent()
  if (data) applySanity(data)

  write('/', {body: homeMain({...HOME, fees: {...HOME.fees, glance: FEES.glance}}, homeNews()), template: 'home', ...HANDMADE.home})
  const feesJsonld = pyJson({'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FEES.faqs.map((q) => ({
    '@type': 'Question', name: q.question, acceptedAnswer: {'@type': 'Answer', text: q.answer},
  }))}, 2)
  write('/fees/', {body: feesMain(FEES), template: 'fees', ...HANDMADE.fees, jsonld: feesJsonld})
  for (const [p, cfg] of Object.entries(SERVICE_PAGES)) buildService(p, cfg)
  for (const slug of Object.keys(S.SUBURBS)) buildSuburb(`/${slug}/`)
  for (const d of S.DOCTORS) buildDoctor(d)
  buildTeam()
  buildAbout()
  buildServicesHub()
  buildFaqs()
  const allPosts = posts()
  buildNews()
  buildNews('/category/clinic-news/', 'Clinic News', 'Clinic News')
  buildNews('/category/doctors/', 'Doctors', 'Doctors', (x) => x.topic === 'clinic')
  buildNews('/category/uncategorised/', 'Uncategorised', 'Uncategorised')
  for (const post of allPosts) buildPost(post, allPosts)
  buildContact()
  buildAppointment()
  buildCareers()
  buildFeedback()
  buildLegal('/terms/', 'Terms of Use')
  buildLegal('/privacy-policy/', 'Website Privacy Policy')
  buildLegal('/clinic-privacy-policy/', 'Clinic Privacy Policy')
  return {pages: PAGES, site: S}
}

let built = null

/** Every page of the site, built once per process. */
export function getSite() {
  built ??= build()
  return built
}
