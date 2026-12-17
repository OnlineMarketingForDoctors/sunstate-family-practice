import {defineArrayMember, defineField, defineType} from 'sanity'
import {homeSectionTypes} from './homeSections'

// Page sections: the building blocks of a page, in the order they appear. Each type matches one layout on the
// site (lib/site/sections.js renders them). Editors add, remove and reorder sections; the design stays in code.

const VARIANT_TITLES = {
  photo: 'Photo', plain: 'Plain (title only)',
  split: 'Photo beside text', band: 'Text on a photo', checklist: 'Checklist with photo', cards: 'Cards',
  compare: 'Two-column comparison', steps: 'Numbered steps', faq: 'Questions and answers', text: 'Text only (full width, for tables)',
}

/** A section type: its fields plus a list preview of "heading" and "Type · variant". */
function section(name, title, fields, {variants = null, description = null} = {}) {
  const variant = variants
    ? [defineField({
      name: 'variant', title: 'Layout', type: 'string', initialValue: variants[0],
      options: {list: variants.map((v) => ({title: VARIANT_TITLES[v] || v, value: v})), layout: 'radio'},
      ...(description ? {description} : {}),
    })]
    : []
  return defineType({
    name,
    title,
    type: 'object',
    fields: [...variant, ...fields],
    preview: {
      select: {heading: 'heading', titleField: 'title', variant: 'variant', media: 'image'},
      prepare: ({heading, titleField, variant, media}) => ({
        title: heading || titleField || title,
        subtitle: [title, VARIANT_TITLES[variant] || variant].filter(Boolean).join(' · '),
        media,
      }),
    },
  })
}

const heading = defineField({name: 'heading', title: 'Heading', type: 'string'})
const photo = (name = 'image', fieldTitle = 'Photo', extra = {}) => defineField({name, title: fieldTitle, type: 'photo', ...extra})
const rich = (name, fieldTitle, extra = {}) => defineField({name, title: fieldTitle, type: 'richText', ...extra})
const simple = (name, fieldTitle, extra = {}) => defineField({name, title: fieldTitle, type: 'simpleText', ...extra})
const text = (name, fieldTitle, rows = 2, extra = {}) => defineField({name, title: fieldTitle, type: 'text', rows, ...extra})
const when = (...variants) => ({parent}) => !variants.includes(parent?.variant || 'split')

export const heroSection = section('heroSection', 'Hero', [
  defineField({name: 'title', title: 'Main heading', type: 'string', validation: (r) => r.required()}),
  defineField({name: 'pill', title: 'Highlight above the heading', type: 'string', description: 'The short line with the pulsing dot', hidden: ({parent}) => parent?.variant === 'plain'}),
  defineField({name: 'kicker', title: 'Small line above the heading', type: 'string', hidden: ({parent}) => parent?.variant === 'plain'}),
  simple('intro', 'Introduction', {hidden: ({parent}) => parent?.variant === 'plain'}),
  photo('image', 'Background photo', {hidden: ({parent}) => parent?.variant === 'plain'}),
  defineField({name: 'quickBar', title: 'Show the quick links bar below', description: 'Online booking, phone, directions and fees', type: 'boolean', initialValue: true, hidden: ({parent}) => parent?.variant === 'plain'}),
  defineField({name: 'trail', title: 'Breadcrumb', description: 'After "Home". Leave the link empty for this page', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'crumb',
    fields: [defineField({name: 'label', title: 'Text', type: 'string'}), defineField({name: 'href', title: 'Link', type: 'string'})],
    preview: {select: {title: 'label', subtitle: 'href'}},
  })]}),
], {variants: ['photo', 'plain']})

export const statementSection = section('statementSection', 'Statement', [
  rich('body', 'Text', {description: 'Shown in large type beside the photos'}),
  photo('image', 'Photo'),
  photo('sideImage', 'Small overlapping photo'),
])

export const contentSection = section('contentSection', 'Content', [
  defineField({name: 'kicker', title: 'Small line above the heading', type: 'string'}),
  heading,
  rich('body', 'Text', {description: 'Cards and comparison columns start at each Subheading (comparison: text after the second column’s list goes under the columns). Numbered steps: each Subheading is a step. Checklist: bulleted lists go in the card beside the photo.'}),
  photo('image', 'Photo', {hidden: when('split', 'band', 'checklist', 'compare', 'steps', 'faq')}),
  photo('sideImage', 'Small overlapping photo', {hidden: when('split')}),
  defineField({name: 'doctor', title: 'Doctor card', description: 'Shows this doctor\u2019s card (as on the Doctors page) instead of the photo, with the text under the photo in place of their interests', type: 'reference', to: [{type: 'doctor'}], hidden: when('split')}),
  rich('caption', 'Text under the photo', {description: 'Shows the photo small, as a portrait (such as a doctor\u2019s photo), with this text under it', hidden: when('split')}),
  photo('image2', 'Second photo', {hidden: when('faq')}),
  defineField({name: 'flip', title: 'Photo on the other side', type: 'boolean', hidden: when('split', 'band')}),
  defineField({name: 'tone', title: 'Background', type: 'string', initialValue: 'white', options: {list: [{title: 'White', value: 'white'}, {title: 'Soft grey', value: 'mist'}], layout: 'radio', direction: 'horizontal'},
    hidden: when('split', 'cards', 'checklist', 'steps', 'text')}),
  defineField({name: 'buttons', title: 'Show the Book online and Call buttons below', type: 'boolean', hidden: when('text', 'split')}),
  defineField({name: 'noButtons', title: 'Hide the Book online and Call buttons', type: 'boolean', hidden: when('checklist')}),
  defineField({name: 'noPhoto', title: 'No photo', description: 'The card sits on its own beside the heading', type: 'boolean', hidden: when('checklist')}),
], {variants: ['split', 'band', 'checklist', 'cards', 'compare', 'steps', 'faq', 'text']})

export const bannerSection = section('bannerSection', 'Banner', [
  heading,
  text('text', 'Text', 3),
  photo('image', 'Background photo'),
  defineField({name: 'linkLabel', title: 'Link text', type: 'string'}),
  defineField({name: 'linkHref', title: 'Link', type: 'string', description: 'A page on this site (e.g. /about-us/), a full web address or mailto:'}),
  defineField({name: 'button', title: 'Show the link as a button', type: 'boolean'}),
])

export const videosSection = section('videosSection', 'Videos', [
  heading,
  defineField({name: 'lead', title: 'Introduction', type: 'string'}),
  defineField({name: 'videos', title: 'Videos', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'video',
    fields: [defineField({name: 'url', title: 'YouTube address', type: 'url', validation: (r) => r.required()}), defineField({name: 'title', title: 'Title', type: 'string'})],
    preview: {select: {title: 'title', subtitle: 'url'}},
  })]}),
])

export const timelineSection = section('timelineSection', 'Story timeline', [
  heading,
  defineField({name: 'lead', title: 'Introduction', type: 'string'}),
  defineField({name: 'events', title: 'Story', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'event',
    fields: [
      defineField({name: 'year', type: 'string', title: 'Year', description: 'e.g. 2009 or Today'}),
      defineField({name: 'title', type: 'string', title: 'Heading'}),
      text('text', 'Text', 3),
    ],
    preview: {select: {title: 'title', subtitle: 'year'}},
  })]}),
])

export const localSection = section('localSection', 'Local area', [
  heading,
  rich('body', 'Text'),
  defineField({name: 'suburbs', title: 'Suburbs', description: 'Suburbs with their own page on the site link to it', type: 'array', of: [{type: 'string'}]}),
  photo('image', 'Background photo'),
  photo('sideImage', 'Side photo'),
  defineField({name: 'captionTitle', title: 'Side photo caption heading', type: 'string'}),
  text('captionText', 'Side photo caption'),
])

const SERVICES = [
  {title: 'Skin Cancer Checks', value: '/skin-checks/'}, {title: 'Total Body Mapping', value: '/total-body-mapping-victoria-point/'},
  {title: 'Melanoma Checks', value: '/melanoma-checks-victoria-point/'},
  {title: 'Basal Cell Carcinoma', value: '/basal-cell-carcinoma/'},
  {title: 'Ear Micro Suction', value: '/ear-micro-suction/'}, {title: 'Iron Infusions', value: '/iron-infusions/'},
  {title: 'Preventive Health', value: '/preventive-health/'}, {title: 'Travel Medicine', value: '/travel-medicine/'},
  {title: 'Chronic Disease Management', value: '/chronic-disease-management/'},
]

export const serviceCardsSection = section('serviceCardsSection', 'Service cards', [
  heading,
  simple('lead', 'Introduction'),
  defineField({name: 'services', title: 'Services', description: 'Each card uses the service page\'s card title, text and photo', type: 'array', of: [{type: 'string'}], options: {list: SERVICES}}),
])

export const featuredServicesSection = section('featuredServicesSection', 'All service cards', [
  heading,
  defineField({name: 'lead', title: 'Introduction', type: 'string'}),
], {description: null})

export const serviceListSection = section('serviceListSection', 'Service list', [
  heading,
  defineField({name: 'intro', title: 'Line above the list', type: 'string'}),
  photo('image', 'Photo'),
  defineField({name: 'items', title: 'Services', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'serviceItem',
    fields: [defineField({name: 'label', title: 'Service', type: 'string'}), defineField({name: 'href', title: 'Link (optional)', type: 'string'})],
    preview: {select: {title: 'label', subtitle: 'href'}},
  })]}),
])

export const sitemapSection = section('sitemapSection', 'Sitemap', [
  defineField({name: 'heading', title: 'Heading (optional)', type: 'string'}),
  defineField({name: 'intro', title: 'Introduction (optional)', type: 'string'}),
  defineField({name: 'pagesTitle', title: 'Pages heading', type: 'string', placeholder: 'Pages'}),
  defineField({name: 'servicesTitle', title: 'Services heading', type: 'string', placeholder: 'Services'}),
  defineField({name: 'suburbsTitle', title: 'Suburbs heading', type: 'string', placeholder: 'Suburbs we serve'}),
  defineField({name: 'doctorsTitle', title: 'Doctors heading', type: 'string', placeholder: 'Our doctors'}),
  defineField({name: 'newsTitle', title: 'News heading', type: 'string', placeholder: 'Health news'}),
], {description: 'Lists every page, doctor and news article automatically, except those hidden from search engines'})

export const relatedServicesSection = section('relatedServicesSection', 'More ways we can help', [
  defineField({name: 'heading', title: 'Heading', type: 'string', placeholder: 'More ways we can help'}),
  defineField({name: 'picks', title: 'Services shown', description: 'Leave empty to show the first six other services with their own card text', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'relatedPick',
    fields: [defineField({name: 'service', title: 'Service', type: 'string', options: {list: SERVICES}, validation: (r) => r.required()}),
      defineField({name: 'title', title: 'Card title', type: 'string', description: 'Left empty, the service page\u2019s card title'}),
      rich('text', 'Card text', {description: 'Left empty, the service page\'s card text'})],
    preview: {select: {title: 'service'}},
  })]}),
])

export const teamSection = section('teamSection', 'Doctor list', [
  heading,
  text('lead', 'Introduction', 3),
])

export const doctorsSection = section('doctorsSection', 'Doctors carousel', [
  heading,
  defineField({name: 'lead', title: 'Introduction', type: 'string'}),
])

export const jobsSection = section('jobsSection', 'Jobs', [
  heading,
  text('lead', 'Introduction', 3),
  defineField({name: 'email', title: 'Applications go to', type: 'string'}),
  defineField({name: 'jobs', title: 'Jobs', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'job',
    fields: [defineField({name: 'title', title: 'Role', type: 'string'}), rich('body', 'Description')],
    preview: {select: {title: 'title'}},
  })]}),
])

export const directionsSection = section('directionsSection', 'Getting here', [
  heading,
  simple('lead', 'Introduction'),
  defineField({name: 'from', title: 'Directions from', description: 'The suburb the directions button starts from', type: 'string'}),
  defineField({name: 'options', title: 'Ways to get here', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'transportOption',
    fields: [defineField({name: 'title', title: 'Heading', type: 'string', description: 'The icon follows the heading: bus, taxi or rideshare, cycling, otherwise a car'}), rich('body', 'Text')],
    preview: {select: {title: 'title'}},
  })]}),
  simple('after', 'Text below the cards'),
])

export const faqListSection = section('faqListSection', 'FAQ list', [
  defineField({name: 'items', title: 'Questions', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'faqItem',
    fields: [
      defineField({name: 'question', type: 'string', title: 'Question', validation: (r) => r.required()}),
      defineField({name: 'answer', type: 'richText', title: 'Answer', validation: (r) => r.required()}),
      // links elsewhere on the site point at some questions (e.g. /faqs/#bulkbill)
      defineField({name: 'anchor', type: 'string', hidden: true, readOnly: true}),
    ],
    preview: {select: {title: 'question'}},
  })]}),
  rich('after', 'Text below the questions'),
  photo('image', 'Photo'),
  photo('image2', 'Second photo'),
])

export const contactCardsSection = section('contactCardsSection', 'Contact details', [
  heading,
  rich('body', 'Text', {description: 'Shown beside the consulting hours (from Site settings) and the map'}),
])

export const contactFormSection = section('contactFormSection', 'Contact form', [heading])

export const imageTextSection = section('imageTextSection', 'Photo and text', [
  heading,
  rich('body', 'Text'),
  photo('image', 'Photo'),
])

export const bookingSection = section('bookingSection', 'Booking form', [
  defineField({name: 'heading', title: 'Heading', type: 'string', readOnly: true, initialValue: 'Online booking', description: 'The HotDoc booking form, from the booking link in Site settings'}),
  rich('intro', 'Text above the form'),
  defineField({name: 'linksTitle', title: 'Side box heading', type: 'string'}),
  rich('links', 'Side box text'),
])

export const highlightsSection = section('highlightsSection', 'Highlights', [
  heading,
  rich('intro', 'Text'),
  rich('list', 'Card list', {description: 'A bulleted list'}),
  rich('after', 'Text below the list'),
])

export const areasSection = section('areasSection', 'Photo cards', [
  heading,
  rich('lead', 'Introduction'),
  defineField({name: 'areas', title: 'Cards', type: 'array', of: [defineArrayMember({
    type: 'object', name: 'area',
    fields: [defineField({name: 'title', title: 'Heading', type: 'string'}), rich('body', 'Text'), photo('image', 'Photo')],
    preview: {select: {title: 'title', media: 'image'}},
  })]}),
])

export const textSection = section('textSection', 'Text', [
  defineField({name: 'heading', title: 'Studio label', type: 'string', description: 'Only shown here, to tell sections apart'}),
  rich('body', 'Text'),
])

export const ctaSection = section('ctaSection', 'Call to action', [
  heading,
  defineField({name: 'text', title: 'Text', type: 'string'}),
  photo('image', 'Background photo'),
])

export const sectionTypes = [
  heroSection, statementSection, contentSection, bannerSection, videosSection, timelineSection, localSection,
  serviceCardsSection, featuredServicesSection, serviceListSection, relatedServicesSection, teamSection, doctorsSection,
  jobsSection, directionsSection, faqListSection, contactCardsSection, contactFormSection, imageTextSection, bookingSection,
  highlightsSection, areasSection, textSection, sitemapSection, ctaSection,
]

/** The page builder field, grouped in the insert menu. */
export const sectionsField = defineField({
  name: 'sections',
  title: 'Page sections',
  type: 'array',
  group: 'content',
  of: [...sectionTypes, ...homeSectionTypes].map((t) => defineArrayMember({type: t.name})),
  options: {
    insertMenu: {
      groups: [
        {name: 'content', title: 'Content', of: ['heroSection', 'statementSection', 'contentSection', 'bannerSection', 'imageTextSection', 'highlightsSection', 'areasSection', 'textSection', 'timelineSection', 'localSection', 'sitemapSection']},
        {name: 'services', title: 'Services & doctors', of: ['serviceCardsSection', 'featuredServicesSection', 'serviceListSection', 'relatedServicesSection', 'teamSection', 'doctorsSection', 'jobsSection']},
        {name: 'contact', title: 'Booking & contact', of: ['ctaSection', 'bookingSection', 'contactCardsSection', 'contactFormSection', 'directionsSection', 'faqListSection']},
        {name: 'media', title: 'Media', of: ['videosSection']},
        {name: 'home', title: 'Homepage', of: homeSectionTypes.map((t) => t.name)},
      ],
      views: [{name: 'list'}],
    },
  },
})
