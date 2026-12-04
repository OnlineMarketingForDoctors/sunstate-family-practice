import {defineField, defineType} from 'sanity'

// The text of a page whose layout is set in the site's code (service, suburb, about, contact pages and so on).
// Pages are added by the developer, so editors can change them but not create or delete them.
export default defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', title: 'Page', readOnly: true}),
    defineField({name: 'path', type: 'string', title: 'Web address', readOnly: true}),
    defineField({name: 'group', type: 'string', hidden: true, readOnly: true}),
    defineField({name: 'notes', type: 'text', title: 'How this page is laid out', readOnly: true, rows: 4,
      description: 'The site arranges this text into its sections automatically. Keep the headings mentioned here, or the page can\'t be built and the site won\'t update.'}),
    defineField({name: 'body', type: 'richText', title: 'Page text'}),
    defineField({name: 'seoTitle', type: 'string', title: 'Search result title', description: 'The title in the browser tab and in search results'}),
    defineField({name: 'seoDescription', type: 'text', rows: 3, title: 'Search result description'}),
  ],
  preview: {select: {title: 'title', subtitle: 'path'}},
})
