// One-off import of seed.json (from export.py) into Sanity. Safe to re-run: documents use fixed ids.
//   SANITY_TOKEN=... node import.mjs
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createClient} from '@sanity/client'
import {Schema} from '@sanity/schema'
import {htmlToBlocks, randomKey} from '@portabletext/block-tools'
import {JSDOM} from 'jsdom'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const seed = JSON.parse(fs.readFileSync(path.join(HERE, 'seed.json'), 'utf8'))
const client = createClient({projectId: '7kczfaut', dataset: 'production', apiVersion: '2024-01-01', token: process.env.SANITY_TOKEN, useCdn: false})

// the same block definition as studio/schemas/richText.js, for the HTML converter
const blockType = Schema.compile({
  name: 'import',
  types: [{type: 'object', name: 'holder', fields: [{name: 'body', type: 'array', of: [{
    type: 'block',
    styles: [{title: 'Normal', value: 'normal'}, {title: 'H2', value: 'h2'}, {title: 'H3', value: 'h3'}, {title: 'H4', value: 'h4'}, {title: 'Quote', value: 'blockquote'}],
    lists: [{title: 'Bullet', value: 'bullet'}, {title: 'Number', value: 'number'}],
    marks: {decorators: [{title: 'Strong', value: 'strong'}, {title: 'Em', value: 'em'}],
            annotations: [{name: 'link', type: 'object', fields: [{name: 'href', type: 'string'}]}]},
  }]}]}],
}).get('holder').fields.find((f) => f.name === 'body').type

const parseHtml = (h) => new JSDOM(h).window.document
const keyed = (o) => ({_key: randomKey(12), ...o})

const assetCache = new Map()
async function image(src, alt) {
  if (!src) return undefined
  if (!assetCache.has(src)) {
    const file = path.join(ROOT, src.replace(/^\//, ''))
    if (!fs.existsSync(file)) { console.warn('  missing image', src); return undefined }
    const asset = await client.assets.upload('image', fs.createReadStream(file), {filename: path.basename(file)})
    assetCache.set(src, asset._id)
  }
  const img = {_type: 'image', asset: {_type: 'reference', _ref: assetCache.get(src)}}
  return alt ? {...img, alt} : img
}

async function richText(blocks) {
  const out = []
  for (const b of blocks || []) {
    if (b.kind === 'html') {
      for (const pt of htmlToBlocks(b.html, blockType, {parseHtml})) {
        if (pt._type === 'block') pt.children = pt.children.map((c) => ({_key: c._key || randomKey(12), ...c}))
        out.push({...pt, _key: pt._key || randomKey(12)})
      }
    } else if (b.kind === 'image') {
      const img = await image(b.src, b.alt)
      if (img) out.push(keyed(img))
    } else if (b.kind === 'youtube') {
      out.push(keyed({_type: 'youtube', url: b.url}))
    }
  }
  return out
}

const slug = (s) => ({_type: 'slug', current: s})
const items = (arr, type) => (arr || []).map((x) => keyed(typeof x === 'string' ? x : {...(type ? {_type: type} : {}), ...x}))
const strings = (arr) => (arr || []).slice()

async function main() {
  const docs = []
  const s = seed.settings
  docs.push({_id: 'siteSettings', _type: 'siteSettings', ...s, hours: items(s.hours), instagram: s.instagram || undefined})

  const f = seed.fees
  docs.push({_id: 'feesPage', _type: 'feesPage', glance: items(f.glance), skinRows: items(f.skinRows, 'feeRow'), skinNotes: strings(f.skinNotes),
    tbmFee: f.tbmFee, gpRows: items(f.gpRows, 'feeRow'), telehealthRows: items(f.telehealthRows, 'feeRow'), telehealthNote: f.telehealthNote,
    bulkHighlights: items(f.bulkHighlights), bulkBilled: strings(f.bulkBilled), payment: items(f.payment), faqs: items(f.faqs, 'qa'),
    importantInfo: strings(f.importantInfo)})

  for (const d of seed.doctors) {
    docs.push({_id: `doctor-${d.slug}`, _type: 'doctor', name: d.name, slug: slug(d.slug), order: d.order, photo: await image(d.photo),
      qualifications: d.qualifications || undefined, role: d.role || undefined, interests: d.interests, consultingDays: d.consultingDays,
      newPatients: d.newPatients, note: d.note || undefined, bio: await richText(d.bio), video: d.video || undefined,
      videoThumbnail: d.videoThumbnail ? await image(d.videoThumbnail) : undefined})
    process.stdout.write('d')
  }
  seed.faqs.forEach(() => {})
  for (const [i, q] of seed.faqs.entries()) {
    docs.push({_id: `faq-${i + 1}`, _type: 'faq', question: q.question, answer: await richText(q.answer), order: q.order})
    process.stdout.write('f')
  }
  for (const p of seed.posts) {
    docs.push({_id: `post-${p.slug}`, _type: 'post', title: p.title, slug: slug(p.slug), publishedAt: p.publishedAt, topic: p.topic,
      image: await image(p.image), body: await richText(p.body), seoTitle: p.seoTitle || undefined, seoDescription: p.seoDescription || undefined})
    process.stdout.write('p')
  }
  console.log(`\nuploaded ${assetCache.size} images; writing ${docs.length} documents`)
  const clean = (o) => JSON.parse(JSON.stringify(o))  // drop undefined fields
  for (let i = 0; i < docs.length; i += 20) {
    const tx = client.transaction()
    docs.slice(i, i + 20).forEach((d) => tx.createOrReplace(clean(d)))
    await tx.commit({visibility: 'async'})
  }
  console.log('done')
}

main().catch((e) => { console.error(e.message); process.exit(1) })
