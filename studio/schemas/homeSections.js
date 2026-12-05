import {defineArrayMember, defineField, defineType} from 'sanity'

// The homepage's own sections. Each is one block of the homepage with its design in code; every text, list and photo
// is here. An empty field keeps the text the site launched with (content/home.json).
const s = (name, title, extra = {}) => defineField({name, title, type: 'string', ...extra})
const t = (name, title, extra = {}) => defineField({name, title, type: 'text', rows: 3, ...extra})
const photo = (name, title, extra = {}) => defineField({name, title, type: 'photo', ...extra})
const list = (name, title, fields, preview, extra = {}) =>
  defineField({name, title, type: 'array', of: [defineArrayMember({type: 'object', name: name + 'Item', fields, preview})], ...extra})
const hidden = (name) => defineField({name, type: 'string', hidden: true, readOnly: true})

/** A homepage section type, listed in the page builder as "heading / Homepage · <title>". */
const section = (name, title, fields, media = null) => defineType({
  name,
  title: `Homepage: ${title}`,
  type: 'object',
  fields,
  preview: {
    select: {heading: 'title', media: media || 'image'},
    prepare: ({heading, media}) => ({title: heading || title, subtitle: `Homepage · ${title}`, media}),
  },
})

export const homeHeroSection = section('homeHeroSection', 'Top of page (video)', [
  s('pill', 'Highlight above the heading'),
  s('title', 'Main heading'),
  t('text', 'Introduction'),
  defineField({name: 'video', title: 'Video (YouTube)', type: 'url', description: 'Opens from the play button (also used by the Total Body Mapping section)'}),
  s('videoLabel', 'Play button label'),
])

export const homeStagesSection = section('homeStagesSection', 'Every stage of life', [
  s('title', 'Heading'), t('lead', 'Introduction'),
  list('items', 'Life stages', [s('title', 'Heading'), t('text', 'Text'), photo('image', 'Photo')], {select: {title: 'title', media: 'image'}}),
], 'items.0.image')

export const homeTbmSection = section('homeTbmSection', 'Total Body Mapping', [
  s('intro', 'Line above the heading'), s('title', 'Heading'), t('lead', 'Introduction'),
  defineField({name: 'points', title: 'Points', type: 'array', of: [{type: 'string'}]}),
  defineField({name: 'images', title: 'Photos', description: 'Main photo, then the round close-up, then the small screen photo. The play button uses the video from the top of the page', type: 'array', of: [{type: 'photo'}], validation: (r) => r.length(3)}),
], 'images.0')

export const homeServicesSection = section('homeServicesSection', 'Our services', [
  s('title', 'Heading'), t('lead', 'Introduction'),
  list('items', 'Services', [
    hidden('key'), s('name', 'Name'), t('text', 'Text'),
    s('href', 'Link', {description: 'e.g. /skin-checks/'}), s('linkLabel', 'Link text'), photo('image', 'Photo'),
  ], {select: {title: 'name', media: 'image'}}),
], 'items.0.image')

export const homeAboutSection = section('homeAboutSection', 'About Sunstate', [
  s('title', 'Heading'), defineField({name: 'body', title: 'Text', type: 'simpleText'}),
  defineField({name: 'images', title: 'Photos', description: 'Large photo, then the overlapping photo', type: 'array', of: [{type: 'photo'}], validation: (r) => r.length(2)}),
  s('minutesTitle', 'Appointment length heading'), defineField({name: 'minutesText', title: 'Appointment length text', type: 'simpleText'}),
], 'images.0')

export const homeLocalSection = section('homeLocalSection', 'Redlands', [
  s('title', 'Heading'), defineField({name: 'intro', title: 'Text above the suburbs', type: 'simpleText'}),
  photo('background', 'Background photo'), photo('image', 'Side photo'),
  s('captionTitle', 'Caption heading'), t('captionText', 'Caption'),
], 'background')

export const homeVisitSection = section('homeVisitSection', 'Your first visit', [
  s('title', 'Heading'), t('lead', 'Introduction'),
  list('steps', 'Steps', [s('title', 'Heading'), t('text', 'Text'), photo('image', 'Photo')], {select: {title: 'title', media: 'image'}}),
], 'steps.0.image')

export const homeValuesSection = section('homeValuesSection', 'Mission, vision and values', [
  s('title', 'Heading'),
  list('panels', 'Panels', [s('title', 'Heading'), t('text', 'Text'), photo('image', 'Photo')], {select: {title: 'title', media: 'image'}}),
], 'panels.0.image')

export const homeDoctorsSection = section('homeDoctorsSection', 'Our doctors', [
  s('title', 'Heading'), t('lead', 'Introduction'),
  s('principalRole', 'Principal’s qualifications and role', {description: 'Next to the principal’s name; the name and photo come from Doctors'}),
  t('principalText', 'About the principal'), photo('teamImage', 'Team photo'), t('training', 'Line below the doctors'),
], 'teamImage')

export const homeFeesSection = section('homeFeesSection', 'Fees', [
  s('title', 'Heading'), t('intro', 'Introduction'),
  defineField({name: 'bulkBilled', title: 'Who is bulk billed', type: 'array', of: [{type: 'string'}], description: 'The prices shown come from "Fees at a glance" on the Fees page'}),
  s('note', 'Note below'), photo('image', 'Photo'),
])

export const homeNewsSection = section('homeNewsSection', 'Clinic news', [
  s('title', 'Heading', {description: 'The six newest news articles are shown automatically'}),
])

export const homeFaqSection = section('homeFaqSection', 'Frequently asked questions', [
  s('title', 'Heading'),
  list('items', 'Questions', [hidden('anchor'), s('question', 'Question'), defineField({name: 'answer', title: 'Answer', type: 'simpleText'})], {select: {title: 'question'}}),
  defineField({name: 'images', title: 'Photos', type: 'array', of: [{type: 'photo'}], validation: (r) => r.length(2)}),
], 'images.0')

export const homeFinalSection = section('homeFinalSection', 'Visit us (hours and map)', [s('title', 'Heading'), photo('image', 'Background photo')])

export const homeContactSection = section('homeContactSection', 'Contact form', [s('title', 'Heading'), t('intro', 'Introduction'), t('note', 'Note about the form')])

export const homeSectionTypes = [
  homeHeroSection, homeStagesSection, homeTbmSection, homeServicesSection, homeAboutSection, homeLocalSection, homeVisitSection,
  homeValuesSection, homeDoctorsSection, homeFeesSection, homeNewsSection, homeFaqSection, homeFinalSection, homeContactSection,
]
