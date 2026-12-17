// Structured data (JSON-LD) for every page, built from the page's content at build time, so it follows every
// edit in Sanity:
//
//   homepage       MedicalClinic / LocalBusiness (clinic details, hours, suburbs, links from Site settings), WebSite, WebPage
//   service pages  WebPage + MedicalProcedure (MedicalWebPage about a MedicalCondition for the pages in CONDITIONS, or
//                  about the procedure for those in PROCEDURES), plus a Physician for each GP named on the page
//   every page     the clinic as a MedicalClinic (name, address, phone, consulting hours; the full entry on the homepage)
//   suburb pages   WebPage about the suburb (a Place), the clinic serving it, and the services shown on the page
//   news articles  WebPage + Article
//   other pages    WebPage
//   any page with questions and answers (FAQ list, homepage FAQ, Content section's questions layout, Fees): FAQPage
//
// Every page also gets a BreadcrumbList from its breadcrumb trail. Addresses use the live domain (S.LIVE).
import {S, prose, dayNumbers} from './render.js'
import {stripTags, unescape} from './util.js'

// facts that aren't page content (structured data stays in code)
const CLINIC_NAME = 'Sunstate Family Practice & Skin Cancer Clinic'
const GEO = {latitude: -27.585345, longitude: 153.2946269}
const FOUNDED = '2009-09-01'
const SPECIALTIES = ['PrimaryCare', 'Dermatology']
// areas served besides the suburb pages (which are added automatically)
const MORE_AREAS = ['Victoria Point', 'Mount Cotton', 'Ormiston', 'Coochiemudlo Island', 'Macleay Island', 'Karragarra Island',
  'Lamb Island', 'Russell Island', 'Birkdale', 'Cornubia', 'Carbrook']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const LANG = 'en-AU'
// service pages about a condition: the page becomes a MedicalWebPage about it
const CONDITIONS = {
  '/basal-cell-carcinoma/': {name: 'Basal cell carcinoma', alternateName: 'BCC', associatedAnatomy: 'Skin',
    code: {'@type': 'MedicalCode', code: 'C44.91', codingSystem: 'ICD-10'},
    signOrSymptom: ['A pink or pearly lump', 'A shiny, pale or pink scaly patch', 'A sore that does not heal or keeps coming back', 'A spot that bleeds, weeps or scabs'],
    riskFactor: ['Ultraviolet (UV) exposure', 'Fair or freckled skin', 'Older age', 'Previous skin cancer'],
    possibleTreatment: ['Surgical excision', 'Curettage and cautery', 'Cryotherapy', 'Imiquimod cream', 'Photodynamic therapy', 'Mohs micrographic surgery', 'Radiation therapy']},
  '/melanoma-checks-victoria-point/': {name: 'Melanoma', associatedAnatomy: 'Skin', diagnostic: true,
    code: {'@type': 'MedicalCode', code: 'C43', codingSystem: 'ICD-10'},
    signOrSymptom: ['Asymmetry: the two halves of the spot look different', 'Border: an uneven, scalloped or notched edge', 'Colour: several shades or patches of colour',
      'Diameter: more than 6 mm across, or smaller but growing', 'Elevated: a raised spot', 'Firm to touch', 'Growing quickly'],
    riskFactor: ['Unprotected sun exposure and sunburn', 'Many moles', 'Pale or freckled skin', 'Previous melanoma or other skin cancer', 'Strong family history of melanoma', 'Weakened immune system', 'Older age'],
    possibleTreatment: ['Excision biopsy', 'Wide local excision'],
    typicalTest: ['Dermoscopy', 'Skin biopsy']},
}

// service pages about a test or procedure: the page becomes a MedicalWebPage about the procedure (and the condition it
// looks for, by the @id of that condition's own page); the procedure gets these details
const PROCEDURES = {
  '/total-body-mapping-victoria-point/': {
    alternateName: ['Mole mapping', 'Total body photography', 'Advanced total body photography', 'Total body mapping (TBM)'],
    diagnostic: true, procedureType: 'NoninvasiveProcedure', bodyLocation: 'Skin',
    howPerformed: 'A trained team member takes standardised photographs of the whole skin surface with the FotoFinder ATBM system, using the same angles, distance and lighting each time. Individual moles of concern are also photographed with a digital dermatoscope. The images are reviewed by a GP during a skin check, with AI-assisted software helping to flag new or changing spots.',
    preparation: 'Come with clean skin: no makeup, sunscreen, moisturiser or fake tan. Wear plain, single-coloured underwear, tie long hair up and remove jewellery.',
    followup: 'The images are kept as a baseline. At follow-up appointments, usually every 6 to 12 months or as your GP advises, new photographs are compared with earlier ones to find new or changing moles. Any spot of concern may be checked with dermoscopy, monitored more closely or biopsied.',
    about: [{'@type': 'MedicalCondition', path: '/melanoma-checks-victoria-point/', name: 'Melanoma'}],
    specialty: 'Dermatology',
  },
  '/skin-checks/': {
    alternateName: ['Skin check', 'Skin cancer check', 'Full skin check', 'Skin cancer screening'],
    diagnostic: true, procedureType: 'NoninvasiveProcedure', bodyLocation: 'Skin',
    howPerformed: 'Your GP talks through your history (past skin cancers or biopsies, family history of melanoma and any spots that concern you), then examines your skin, either a full skin examination or a more focused check, using a dermatoscope: a magnifying light that shows structures in the skin that are not visible to the naked eye.',
    preparation: 'No referral is needed. Bring notes about any spots that concern you and any history of skin cancer or biopsies. You will be offered appropriate draping or a gown, and a chaperone if you would like one.',
    followup: 'If a spot looks suspicious, your GP discusses next steps, which may include monitoring, a biopsy, removal at the practice or a referral. Skin checks are often repeated annually, or more often for people at higher risk, as your GP advises. Total Body Mapping is available for closer monitoring over time.',
    about: [{'@type': 'MedicalCondition', name: 'Skin cancer', alternateName: ['Melanoma', 'Basal cell carcinoma', 'Squamous cell carcinoma'], associatedAnatomy: {'@type': 'AnatomicalStructure', name: 'Skin'}}],
    specialty: 'Dermatology',
  },
}
// medical review of a page: {lastReviewed: 'YYYY-MM-DD', reviewedBy: 'Dr ...' (a doctor's name)}, once the practice confirms it
const REVIEWS = {}

const abs = (u) => (!u ? null : /^https?:/.test(u) ? u : S.LIVE.replace(/\/+$/, '') + (u.startsWith('/') ? u : '/' + u))
const text = (html) => unescape(stripTags(String(html ?? '').replace(/<\/(p|li|h\d)>|<br\s*\/?>/g, ' '))).replace(/[\s​]+/g, ' ').trim()
const ids = () => ({clinic: abs('/#clinic'), website: abs('/#website')})
const phone = (s) => {
  const d = String(s || '').replace(/[^\d+]/g, '')
  return !d ? null : d.startsWith('+') ? d : d.startsWith('0') ? '+61' + d.slice(1) : d
}

/** Drop empty values so the output only carries what the content has. */
function clean(x) {
  if (Array.isArray(x)) return x.map(clean).filter((v) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))
  if (x && typeof x === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(x)) {
      const c = clean(v)
      if (c !== null && c !== undefined && c !== '' && !(Array.isArray(c) && !c.length)) out[k] = c
    }
    return out
  }
  return x
}

function address() {
  const parts = String(S.ADDRESS || '').split(',').map((s) => s.trim())
  const m = /^([A-Z]{2,3})\s+(\d{4})$/.exec(parts[parts.length - 1] || '')
  if (parts.length < 3 || !m) return {'@type': 'PostalAddress', streetAddress: S.ADDRESS, addressCountry: 'AU'}
  return {'@type': 'PostalAddress', streetAddress: parts.slice(0, -2).join(', '), addressLocality: parts[parts.length - 2],
    addressRegion: m[1], postalCode: m[2], addressCountry: 'AU'}
}

// '7.30am to 6.30pm' -> ['07:30', '18:30']; rows that aren't times (such as 'Opening soon') are left out
function times(t) {
  const m = /(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm)\s*(?:to|–|-)\s*(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm)/i.exec(t || '')
  if (!m) return null
  const hhmm = (h, min, ap) => `${String((Number(h) % 12) + (ap.toLowerCase() === 'pm' ? 12 : 0)).padStart(2, '0')}:${min || '00'}`
  return [hhmm(m[1], m[2], m[3]), hhmm(m[4], m[5], m[6])]
}

function openingHours() {
  return (S.HOURS || []).map(([days, t]) => {
    const span = times(t)
    const nums = dayNumbers(days || '')
    if (!span || !nums) return null
    const names = nums.split(',').map((n) => DAYS[Number(n)])
    return {'@type': 'OpeningHoursSpecification', dayOfWeek: names.length === 1 ? names[0] : names, opens: span[0], closes: span[1]}
  }).filter(Boolean)
}

function clinic(full) {
  // the full LocalBusiness entry is on the homepage; other pages carry the same clinic (same @id) with its name,
  // address, phone and consulting hours
  const base = {'@type': full ? ['MedicalClinic', 'LocalBusiness'] : 'MedicalClinic', '@id': ids().clinic, name: CLINIC_NAME, url: abs('/'),
    logo: abs(S.HEADER?.logo?.src), telephone: phone(S.TEL.replace(/^tel:/, '')), address: address(), openingHoursSpecification: openingHours()}
  if (!full) return base
  const areas = [...new Set([...MORE_AREAS.slice(0, 1), ...Object.values(S.SUBURBS).map((x) => x.name), ...MORE_AREAS.slice(1)])]
  return {...base, image: [abs(S.HEADER?.logo?.src)], email: S.EMAIL, faxNumber: phone(S.FAX), foundingDate: FOUNDED,
    geo: {'@type': 'GeoCoordinates', ...GEO}, hasMap: S.MAP?.link,
    areaServed: areas.map((name) => ({'@type': 'Place', name})), medicalSpecialty: SPECIALTIES,
    sameAs: [S.FACEBOOK, S.YOUTUBE, S.INSTAGRAM].filter(Boolean)}
}

// the breadcrumb trail as the page shows it (nav.crumbs in the page's HTML)
// (on news articles the last step shows the topic, which has no page of its own: the article's title stands in)
function breadcrumb(url, main, name, isPost) {
  const nav = /<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/.exec(main)
  if (!nav) return null
  const items = [...nav[1].matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>|<span aria-current="page">([\s\S]*?)<\/span>/g)]
    .map((m) => (m[1] ? {name: text(m[2]), item: abs(m[1])} : {name: text(m[3]) || name, item: url}))
  if (isPost && items.length) items[items.length - 1] = {name, item: url}
  if (items.length < 2) return null
  return {'@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
    itemListElement: items.map((x, i) => ({'@type': 'ListItem', position: i + 1, name: x.name, item: x.item}))}
}

/** Questions and answers in any of the shapes the content uses: build blocks, HTML strings or plain text. */
export function faqItem(question, answer) {
  const a = Array.isArray(answer) ? (answer.every((x) => typeof x === 'string') ? answer.join(' ') : prose(answer)) : answer
  const q = text(question)
  const t = text(a)
  return q && t ? {q, a: t} : null
}

/**
 * The JSON-LD for one page.
 * kind: 'home' | 'service' | 'post' | 'page'; faqs: [{q, a}] (from faqItem); image: the page's main photo;
 * post: {headline, published, modified, topic}; service: {name}; suburb: {name, services: [{name, href}]}.
 */
export function pageSchema({path, kind = 'page', title, description, main, faqs = [], image = null, post = null, service = null, suburb = null}) {
  const url = abs(path)
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(main)
  const name = (h1 && text(h1[1])) || text(title).split(/ [|–-] /)[0]
  const desc = text(description)
  const firstImg = /<img[^>]+src="([^"]+)"/.exec(main)
  const photo = abs(image || (firstImg && firstImg[1]))
  const crumbs = breadcrumb(url, main, name, kind === 'post')
  const {clinic: clinicId, website: websiteId} = ids()

  const page = {'@type': 'WebPage', '@id': url + '#webpage', url, name, description: desc, inLanguage: LANG,
    isPartOf: {'@id': websiteId}, publisher: {'@id': clinicId}, primaryImageOfPage: photo ? {'@type': 'ImageObject', url: photo} : null,
    breadcrumb: crumbs ? {'@id': crumbs['@id']} : null}
  const graph = []

  if (kind === 'home') {
    graph.push(clinic(true))
    page.about = {'@id': clinicId}
  } else {
    graph.push(clinic(false))
  }
  graph.push({'@type': 'WebSite', '@id': websiteId, url: abs('/'), name: CLINIC_NAME, inLanguage: LANG, publisher: {'@id': clinicId}})
  graph.push(page)

  if (kind === 'service') {
    const proc = {'@type': 'MedicalProcedure', '@id': url + '#procedure', name: service?.name || name, description: desc, url,
      image: photo}
    page.mainEntity = {'@id': proc['@id']}
    graph.push(proc)
    const cond = CONDITIONS[path]
    if (cond) {
      const c = {'@type': 'MedicalCondition', '@id': url + '#condition', name: cond.name, alternateName: cond.alternateName,
        associatedAnatomy: {'@type': 'AnatomicalStructure', name: cond.associatedAnatomy}, code: cond.code,
        signOrSymptom: cond.signOrSymptom.map((x) => ({'@type': 'MedicalSignOrSymptom', name: x})),
        riskFactor: cond.riskFactor.map((x) => ({'@type': 'MedicalRiskFactor', name: x})),
        possibleTreatment: [...(cond.diagnostic ? [] : [{'@id': proc['@id']}]), ...cond.possibleTreatment.map((x) => ({'@type': 'MedicalTherapy', name: x}))],
        typicalTest: (cond.typicalTest || []).map((x) => ({'@type': 'MedicalTest', name: x}))}
      if (cond.diagnostic) proc['@type'] = 'DiagnosticProcedure'
      page['@type'] = 'MedicalWebPage'
      page.about = {'@id': c['@id']}
      page.medicalAudience = {'@type': 'MedicalAudience', audienceType: 'Patient'}
      graph.push(c)
    }
    const more = PROCEDURES[path]
    if (more) {
      if (more.diagnostic) proc['@type'] = 'DiagnosticProcedure'
      Object.assign(proc, {alternateName: more.alternateName, procedureType: 'https://schema.org/' + more.procedureType,
        bodyLocation: more.bodyLocation, howPerformed: more.howPerformed, preparation: more.preparation, followup: more.followup})
      page['@type'] = 'MedicalWebPage'
      page.about = [{'@id': proc['@id']}, ...more.about.map(({path: p, ...x}) => (p ? {...x, '@id': abs(p) + '#condition', url: abs(p)} : {...x, '@id': url + '#condition'}))]
      page.specialty = 'https://schema.org/' + more.specialty
      page.medicalAudience = {'@type': 'MedicalAudience', audienceType: 'Patient'}
    }
    // the GPs named on the page
    const said = text(main)
    const docs = (S.DOCTORS || []).filter((d) => d.name && said.includes(d.name))
    for (const d of docs) {
      graph.push({'@type': 'Physician', '@id': abs(d.href) + '#physician', name: d.name, url: abs(d.href), image: abs(d.img),
        description: [d.quals, d.interest && 'Interests: ' + d.interest].filter(Boolean).join('. '), medicalSpecialty: 'https://schema.org/PrimaryCare',
        telephone: graph[0].telephone, address: graph[0].address, parentOrganization: {'@id': clinicId}})
    }
    if (docs.length) page.mentions = docs.map((d) => ({'@id': abs(d.href) + '#physician'}))
  }
  const review = REVIEWS[path]
  if (review && page['@type'] === 'MedicalWebPage') {
    const by = (S.DOCTORS || []).find((d) => d.name === review.reviewedBy)
    page.lastReviewed = review.lastReviewed
    page.reviewedBy = by ? {'@type': 'Physician', '@id': abs(by.href) + '#physician', name: by.name, url: abs(by.href)} : {'@type': 'Person', name: review.reviewedBy}
  }
  if (kind === 'suburb' && suburb) {
    const place = {'@type': 'Place', '@id': url + '#area', name: suburb.name,
      address: {'@type': 'PostalAddress', addressLocality: suburb.name, addressRegion: address().addressRegion, addressCountry: 'AU'}}
    graph[0].areaServed = {'@id': place['@id']}
    page.about = [{'@id': clinicId}, {'@id': place['@id']}]
    page.spatialCoverage = {'@id': place['@id']}
    // the same @id as the service page's MedicalProcedure, so the two are one entry
    page.mentions = (suburb.services || []).map((x) => ({'@type': 'MedicalProcedure', '@id': abs(x.href) + '#procedure', name: x.name, url: abs(x.href)}))
    graph.push(place)
  }
  if (kind === 'post' && post) {
    const art = {'@type': 'Article', '@id': url + '#article', headline: text(post.headline).slice(0, 110), description: desc,
      image: photo ? [photo] : null, datePublished: post.published, dateModified: post.modified || post.published,
      author: {'@id': clinicId}, publisher: {'@id': clinicId}, mainEntityOfPage: {'@id': page['@id']}, articleSection: post.topic,
      inLanguage: LANG, isPartOf: {'@id': page['@id']}}
    page.mainEntity = {'@id': art['@id']}
    graph.push(art)
  }
  const qa = faqs.filter(Boolean)
  if (qa.length) {
    graph.push({'@type': 'FAQPage', '@id': url + '#faq', url, name, inLanguage: LANG, isPartOf: {'@id': websiteId},
      mainEntity: qa.map((x) => ({'@type': 'Question', name: x.q, acceptedAnswer: {'@type': 'Answer', text: x.a}}))})
  }
  if (crumbs) graph.push(crumbs)
  // '<' escaped so the data can't close its script tag
  return JSON.stringify(clean({'@context': 'https://schema.org', '@graph': graph}), null, 1).replaceAll('<', '\\u003c')
}
