import {defineField, defineType} from 'sanity'
import {sectionsField} from './sections'

// A page of the site, built from page sections in order. Pages are added by the developer, so editors can
// change them (and add, remove or reorder their sections) but not create or delete them.
const isService = ({document}) => document?.group !== 'service'

export default defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fieldsets: [{name: 'card', title: 'Service card', description: 'Shown on the Our Services page, suburb pages and "More ways we can help"', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({name: 'title', type: 'string', title: 'Page', readOnly: true, group: 'content'}),
    defineField({name: 'path', type: 'string', title: 'Web address', readOnly: true, group: ['content', 'seo']}),
    defineField({name: 'group', type: 'string', hidden: true, readOnly: true}),
    sectionsField,

    defineField({name: 'cardTitle', type: 'string', title: 'Card title', group: 'content', fieldset: 'card', hidden: isService}),
    defineField({name: 'cardText', type: 'text', rows: 2, title: 'Card text', group: 'content', fieldset: 'card', hidden: isService}),
    defineField({name: 'cardImage', type: 'photo', title: 'Card photo', group: 'content', fieldset: 'card', hidden: isService}),

    defineField({name: 'seoTitle', type: 'string', title: 'Search result title', description: 'The title in the browser tab and in search results', group: 'seo'}),
    defineField({name: 'seoDescription', type: 'text', rows: 3, title: 'Search result description', group: 'seo'}),
    defineField({name: 'noindex', type: 'boolean', title: 'Hide from search engines', description: 'Keeps this page out of search results (adds a “noindex” robots tag), also once the rest of the site is open to search engines', initialValue: false, group: 'seo'}),
  ],
  preview: {select: {title: 'title', subtitle: 'path'}},
})
