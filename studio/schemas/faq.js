import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({name: 'question', type: 'string', title: 'Question', validation: (r) => r.required()}),
    defineField({name: 'answer', type: 'richText', title: 'Answer', validation: (r) => r.required()}),
    defineField({name: 'order', type: 'number', title: 'Order', description: 'Lower numbers come first'}),
    // links elsewhere on the site point at some questions (e.g. /faqs/#bulkbill)
    defineField({name: 'anchor', type: 'string', hidden: true, readOnly: true}),
  ],
  orderings: [{title: 'Page order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'question'}},
})
