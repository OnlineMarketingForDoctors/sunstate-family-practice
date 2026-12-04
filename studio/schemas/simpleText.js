import {defineArrayMember, defineField, defineType} from 'sanity'

// Paragraphs with bold, italic and links, for short homepage texts
export default defineType({
  name: 'simpleText',
  title: 'Text',
  type: 'array',
  of: [defineArrayMember({
    type: 'block',
    styles: [{title: 'Paragraph', value: 'normal'}],
    lists: [],
    marks: {
      decorators: [{title: 'Bold', value: 'strong'}, {title: 'Italic', value: 'em'}],
      annotations: [defineField({name: 'link', type: 'object', title: 'Link', fields: [
        defineField({name: 'href', type: 'string', title: 'Address', description: 'A page on this site (e.g. /fees/), a full web address, tel: or mailto:'}),
      ]})],
    },
  })],
})
