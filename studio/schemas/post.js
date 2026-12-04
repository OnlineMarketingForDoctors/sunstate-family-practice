import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'post',
  title: 'News article',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', title: 'Title', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', title: 'Web address', description: 'The article lives at /<this>/', options: {source: 'title'}, validation: (r) => r.required()}),
    defineField({name: 'publishedAt', type: 'datetime', title: 'Published', initialValue: () => new Date().toISOString(), validation: (r) => r.required()}),
    defineField({
      name: 'topic',
      type: 'string',
      title: 'Topic',
      options: {list: [
        {title: 'Skin health', value: 'skin'},
        {title: 'Clinic news', value: 'clinic'},
        {title: 'Women’s health', value: 'women'},
        {title: 'Healthy living', value: 'living'},
        {title: 'Conditions', value: 'conditions'},
        {title: 'COVID-19', value: 'covid'},
      ]},
    }),
    defineField({name: 'image', type: 'image', title: 'Featured image', options: {hotspot: true}}),
    defineField({name: 'homeImage', type: 'photo', title: 'Homepage photo', description: 'Optional; used when the article is among the six newest on the homepage. The featured image is used otherwise'}),
    defineField({name: 'excerpt', type: 'text', rows: 3, title: 'Summary', description: 'Optional; shown on the news page. The start of the article is used otherwise'}),
    defineField({name: 'body', type: 'richText', title: 'Article', validation: (r) => r.required()}),
    defineField({name: 'seoTitle', type: 'string', title: 'Search result title', description: 'Optional; the title is used otherwise'}),
    defineField({name: 'seoDescription', type: 'text', rows: 2, title: 'Search result description', description: 'Optional; the summary is used otherwise'}),
  ],
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'publishedAt', media: 'image'}},
})
