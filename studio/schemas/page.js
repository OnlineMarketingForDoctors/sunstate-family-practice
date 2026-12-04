import {defineArrayMember, defineField, defineType} from 'sanity'

// The content of a page whose layout is set in the site's code (service, suburb, about, contact pages and so on).
// Pages are added by the developer, so editors can change them but not create or delete them.
// Each page lists the optional fields its layout uses in `uses`; the others stay hidden.
const used = (name) => ({document}) => !(document?.uses || []).includes(name)
const opt = (name, def) => defineField({...def, name, hidden: used(name)})

export default defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  groups: [
    {name: 'text', title: 'Page text', default: true},
    {name: 'top', title: 'Top of page'},
    {name: 'more', title: 'Other sections'},
    {name: 'card', title: 'Service card'},
    {name: 'seo', title: 'Search results'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', title: 'Page', readOnly: true, group: 'text'}),
    defineField({name: 'path', type: 'string', title: 'Web address', readOnly: true, group: 'text'}),
    defineField({name: 'group', type: 'string', hidden: true, readOnly: true}),
    defineField({name: 'uses', type: 'array', of: [{type: 'string'}], hidden: true, readOnly: true}),
    defineField({name: 'notes', type: 'text', title: 'How this page is laid out', readOnly: true, rows: 4, group: 'text',
      description: 'The site arranges this text into its sections automatically. Keep the headings mentioned here, or the page can\'t be built and the site won\'t update.'}),
    defineField({name: 'body', type: 'richText', title: 'Page text', group: 'text'}),

    opt('heroTitle', {type: 'string', title: 'Main heading', group: 'top'}),
    opt('heroPill', {type: 'string', title: 'Highlight above the heading', description: 'The short line with the pulsing dot', group: 'top'}),
    opt('heroText', {type: 'text', rows: 3, title: 'Introduction', group: 'top'}),
    opt('heroImage', {type: 'photo', title: 'Top photo', group: 'top'}),

    opt('introTitle', {type: 'string', title: 'First section heading', group: 'more'}),
    opt('introText', {type: 'text', rows: 3, title: 'First section introduction', group: 'more'}),
    opt('listIntro', {type: 'string', title: 'Line above the list of services', group: 'more'}),
    opt('statementPhoto', {type: 'photo', title: 'Section photo', group: 'more'}),
    opt('statementSidePhoto', {type: 'photo', title: 'Small overlapping photo', group: 'more'}),
    opt('timelineTitle', {type: 'string', title: 'Story heading', group: 'more'}),
    opt('timelineLead', {type: 'string', title: 'Story introduction', group: 'more'}),
    opt('timeline', {type: 'array', title: 'Story', group: 'more', of: [defineArrayMember({
      type: 'object', name: 'event',
      fields: [
        defineField({name: 'year', type: 'string', title: 'Year', description: 'e.g. 2009 or Today'}),
        defineField({name: 'title', type: 'string', title: 'Heading'}),
        defineField({name: 'text', type: 'text', rows: 3, title: 'Text'}),
      ],
      preview: {select: {title: 'title', subtitle: 'year'}},
    })]}),
    opt('localTitle', {type: 'string', title: 'Redlands section heading', group: 'more'}),
    opt('localImage', {type: 'photo', title: 'Redlands background photo', group: 'more'}),
    opt('localSidePhoto', {type: 'photo', title: 'Redlands side photo', group: 'more'}),
    opt('captionTitle', {type: 'string', title: 'Side photo caption heading', group: 'more'}),
    opt('captionText', {type: 'text', rows: 2, title: 'Side photo caption', group: 'more'}),
    opt('bandTitle', {type: 'string', title: 'Banner heading', group: 'more'}),
    opt('bandText', {type: 'text', rows: 3, title: 'Banner text', group: 'more'}),
    opt('bandImage', {type: 'photo', title: 'Banner photo', group: 'more'}),
    opt('photos', {type: 'array', title: 'Section photos', description: 'Used in turn by the page\'s sections', of: [{type: 'photo'}], options: {layout: 'grid'}, group: 'more'}),
    opt('closingTitle', {type: 'string', title: 'Closing heading', group: 'more'}),
    opt('closingText', {type: 'string', title: 'Closing text', group: 'more'}),

    opt('cardTitle', {type: 'string', title: 'Card title', description: 'Shown on the Our Services page, suburb pages and "More ways we can help"', group: 'card'}),
    opt('cardText', {type: 'text', rows: 2, title: 'Card text', group: 'card'}),
    opt('cardImage', {type: 'photo', title: 'Card photo', group: 'card'}),

    defineField({name: 'seoTitle', type: 'string', title: 'Search result title', description: 'The title in the browser tab and in search results', group: 'seo'}),
    defineField({name: 'seoDescription', type: 'text', rows: 3, title: 'Search result description', group: 'seo'}),
  ],
  preview: {select: {title: 'title', subtitle: 'path'}},
})
