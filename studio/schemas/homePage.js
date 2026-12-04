import {defineArrayMember, defineField, defineType} from 'sanity'

// The homepage. Its layout is set in the site's code; every text, list and photo is here.
const s = (name, title, extra = {}) => defineField({name, title, type: 'string', ...extra})
const t = (name, title, extra = {}) => defineField({name, title, type: 'text', rows: 3, ...extra})
const photo = (name, title, extra = {}) => defineField({name, title, type: 'photo', ...extra})
const list = (name, title, fields, preview, extra = {}) =>
  defineField({name, title, type: 'array', of: [defineArrayMember({type: 'object', name: name + 'Item', fields, preview})], ...extra})
const section = (name, title, fields, extra = {}) => defineField({name, title, type: 'object', options: {collapsible: true, collapsed: true}, fields, ...extra})
const hidden = (name) => defineField({name, type: 'string', hidden: true, readOnly: true})

export default defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
  fields: [
    section('hero', 'Top of page', [
      s('pill', 'Highlight above the heading'),
      s('title', 'Main heading'),
      t('text', 'Introduction'),
      defineField({name: 'video', title: 'Video (YouTube)', type: 'url', description: 'Opens from the play button'}),
      s('videoLabel', 'Play button label'),
    ], {options: {collapsible: true, collapsed: false}}),
    section('stages', 'Every stage of life', [
      s('title', 'Heading'), t('lead', 'Introduction'),
      list('items', 'Life stages', [s('title', 'Heading'), t('text', 'Text'), photo('image', 'Photo')], {select: {title: 'title', media: 'image'}}),
    ]),
    section('tbm', 'Total Body Mapping', [
      s('intro', 'Line above the heading'), s('title', 'Heading'), t('lead', 'Introduction'),
      defineField({name: 'points', title: 'Points', type: 'array', of: [{type: 'string'}]}),
      defineField({name: 'images', title: 'Photos', description: 'Main photo, then the round close-up, then the small screen photo', type: 'array', of: [{type: 'photo'}], validation: (r) => r.length(3)}),
    ]),
    section('services', 'Our services', [
      s('title', 'Heading'), t('lead', 'Introduction'),
      list('items', 'Services', [
        hidden('key'), s('name', 'Name'), t('text', 'Text'),
        s('href', 'Link', {description: 'e.g. /skin-checks/'}), s('linkLabel', 'Link text'), photo('image', 'Photo'),
      ], {select: {title: 'name', media: 'image'}}),
    ]),
    section('about', 'About Sunstate', [
      s('title', 'Heading'), defineField({name: 'body', title: 'Text', type: 'simpleText'}),
      defineField({name: 'images', title: 'Photos', description: 'Large photo, then the overlapping photo', type: 'array', of: [{type: 'photo'}], validation: (r) => r.length(2)}),
      s('minutesTitle', 'Appointment length heading'), defineField({name: 'minutesText', title: 'Appointment length text', type: 'simpleText'}),
    ]),
    section('local', 'Redlands', [
      s('title', 'Heading'), defineField({name: 'intro', title: 'Text above the suburbs', type: 'simpleText'}),
      photo('background', 'Background photo'), photo('image', 'Side photo'),
      s('captionTitle', 'Caption heading'), t('captionText', 'Caption'),
    ]),
    section('visit', 'Your first visit', [
      s('title', 'Heading'), t('lead', 'Introduction'),
      list('steps', 'Steps', [s('title', 'Heading'), t('text', 'Text'), photo('image', 'Photo')], {select: {title: 'title', media: 'image'}}),
    ]),
    section('values', 'Mission, vision and values', [
      s('title', 'Heading'),
      list('panels', 'Panels', [s('title', 'Heading'), t('text', 'Text'), photo('image', 'Photo')], {select: {title: 'title', media: 'image'}}),
    ]),
    section('doctors', 'Our doctors', [
      s('title', 'Heading'), t('lead', 'Introduction'),
      s('principalRole', 'Principal’s qualifications and role', {description: 'Next to the principal’s name; the name and photo come from Doctors'}),
      t('principalText', 'About the principal'), photo('teamImage', 'Team photo'), t('training', 'Line below the doctors'),
    ]),
    section('fees', 'Fees', [
      s('title', 'Heading'), t('intro', 'Introduction'),
      defineField({name: 'bulkBilled', title: 'Who is bulk billed', type: 'array', of: [{type: 'string'}], description: 'The prices shown come from "Fees at a glance" on the Fees page'}),
      s('note', 'Note below'), photo('image', 'Photo'),
    ]),
    section('news', 'Clinic news', [
      s('title', 'Heading', {description: 'The six newest news articles are shown automatically'}),
    ]),
    section('faq', 'Frequently asked questions', [
      s('title', 'Heading'),
      list('items', 'Questions', [hidden('anchor'), s('question', 'Question'), defineField({name: 'answer', title: 'Answer', type: 'simpleText'})], {select: {title: 'question'}}),
      defineField({name: 'images', title: 'Photos', type: 'array', of: [{type: 'photo'}], validation: (r) => r.length(2)}),
    ]),
    section('final', 'Visit us', [s('title', 'Heading'), photo('image', 'Background photo')]),
    section('contact', 'Contact form', [s('title', 'Heading'), t('intro', 'Introduction'), t('note', 'Note about the form')]),
    defineField({name: 'seoTitle', title: 'Search result title', type: 'string'}),
    defineField({name: 'seoDescription', title: 'Search result description', type: 'text', rows: 3}),
  ],
  preview: {prepare: () => ({title: 'Homepage'})},
})
