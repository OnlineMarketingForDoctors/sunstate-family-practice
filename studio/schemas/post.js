import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'post',
  title: 'News article',
  type: 'document',
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', title: 'Title', validation: (r) => r.required(), group: 'content'}),
    defineField({name: 'slug', type: 'slug', title: 'Web address', description: 'The article lives at /<this>/', options: {source: 'title'}, validation: (r) => r.required(), group: 'seo'}),
    defineField({name: 'publishedAt', type: 'datetime', title: 'Published', initialValue: () => new Date().toISOString(), validation: (r) => r.required(), group: 'content'}),
    defineField({name: 'topic', type: 'reference', to: [{type: 'newsCategory'}], title: 'Topic', description: 'Edit the topics under News categories', options: {disableNew: true}, group: 'content'}),
    defineField({name: 'image', type: 'image', title: 'Featured image', options: {hotspot: true}, group: 'content'}),
    defineField({name: 'homeImage', type: 'photo', title: 'Homepage photo', description: 'Optional; used when the article is among the six newest on the homepage. The featured image is used otherwise', group: 'content'}),
    defineField({name: 'excerpt', type: 'text', rows: 3, title: 'Summary', description: 'Optional; shown on the news page. The start of the article is used otherwise', group: 'content'}),
    defineField({name: 'body', type: 'richText', title: 'Article', validation: (r) => r.required(), group: 'content'}),
    defineField({name: 'seoTitle', type: 'string', title: 'Search result title', description: 'Optional; the title is used otherwise', group: 'seo'}),
    defineField({name: 'seoDescription', type: 'text', rows: 2, title: 'Search result description', description: 'Optional; the summary is used otherwise', group: 'seo'}),
    defineField({name: 'noindex', type: 'boolean', title: 'Hide from search engines', description: 'Keeps this page out of search results (adds a “noindex” robots tag), also once the rest of the site is open to search engines', initialValue: false, group: 'seo'}),
  ],
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'publishedAt', media: 'image'}},
})
