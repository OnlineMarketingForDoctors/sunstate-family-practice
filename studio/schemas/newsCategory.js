import {defineField, defineType} from 'sanity'

// A news topic: the filter buttons on the News page and the label on each article.
export default defineType({
  name: 'newsCategory',
  title: 'News category',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', title: 'Name', validation: (r) => r.required()}),
    defineField({name: 'key', type: 'slug', title: 'Key', description: 'Used by the site to filter articles; set it once from the name', options: {source: 'name', maxLength: 40}, validation: (r) => r.required()}),
    defineField({name: 'order', type: 'number', title: 'Order', description: 'Order of the filter buttons on the News page; lower numbers come first'}),
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'key.current'}},
})
