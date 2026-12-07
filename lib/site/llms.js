// /llms.txt (https://llmstxt.org): a plain Markdown guide to the site for AI assistants, built from the same content as
// the pages at every build (app/llms.txt/route.js). It lists the same pages as the /sitemap/ page, so pages with
// "Hide from search engines" ticked are left out, and uses the live domain (S.LIVE).
import {unescape} from './util.js'

const CLINIC = 'Sunstate Family Practice & Skin Cancer Clinic'
const TITLES = {pages: 'Main pages', services: 'Services', suburbs: 'Areas we serve', doctors: 'Our doctors', news: 'Health news'}

const abs = (S, u) => (/^https?:/.test(u) ? u : S.LIVE.replace(/\/+$/, '') + u)
const oneLine = (s) => unescape(String(s || '')).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
// keep link text from breaking the Markdown
const md = (s) => oneLine(s).replace(/([[\]])/g, '\\$1')

/** groups: from sitemapGroups() in pages.js; pages: the built pages (for each page's description). */
export function llmsTxt({S, groups, pages}) {
  const line = (x) => {
    const d = oneLine(pages.get(x.href)?.description)
    return `- [${md(x.label)}](${abs(S, x.href)})${d ? `: ${d}` : ''}`
  }
  const hours = (S.HOURS || []).map(([d, t]) => `${oneLine(d)} ${oneLine(t)}`).join('; ')
  const home = pages.get('/')
  const out = [
    `# ${CLINIC}`,
    '',
    `> ${oneLine(home?.description) || 'A family GP practice and skin cancer clinic in Victoria Point, Queensland.'}`,
    '',
    `${CLINIC} is a general practice (GP) clinic in Victoria Point, Queensland, Australia, offering family medicine and skin cancer checks, serving the Redlands and nearby suburbs.`,
    '',
    '## Clinic details',
    '',
    `- Address: ${oneLine(S.ADDRESS)}`,
    `- Phone: ${oneLine(S.PHONE)}`,
    S.AFTER_HOURS ? `- After hours: ${oneLine(S.AFTER_HOURS)}` : null,
    S.EMAIL ? `- Email: ${S.EMAIL}` : null,
    hours ? `- Opening hours: ${hours}${S.HOURS_NOTE ? `. ${oneLine(S.HOURS_NOTE)}` : ''}` : null,
    S.HOTDOC ? `- Book online: ${S.HOTDOC}` : null,
    S.MAP?.link ? `- Map: ${S.MAP.link}` : null,
    '- Medical emergencies: call 000.',
  ].filter((x) => x !== null)
  for (const g of groups) {
    // the articles go last, under "Optional": the spec's section for what can be skipped when context is short
    if (g.key === 'news') continue
    out.push('', `## ${TITLES[g.key] || g.key}`, '', ...g.items.map(line))
  }
  const news = groups.find((g) => g.key === 'news')
  if (news) out.push('', '## Optional', '', ...news.items.map(line))
  out.push('', `General information on this website is not a substitute for individual medical advice. Book an appointment with a GP for advice about your own health.`, '')
  return out.join('\n')
}
