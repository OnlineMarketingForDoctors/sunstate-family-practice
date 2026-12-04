import {defineArrayMember, defineField, defineType} from 'sanity'

// Body text used by doctors' bios, FAQ answers and news articles
export default defineType({
  name: 'richText',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Paragraph', value: 'normal'},
        {title: 'Heading', value: 'h2'},
        {title: 'Subheading', value: 'h3'},
        {title: 'Small heading', value: 'h4'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullets', value: 'bullet'},
        {title: 'Numbered', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Bold', value: 'strong'},
          {title: 'Italic', value: 'em'},
        ],
        annotations: [
          defineField({
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [
              defineField({name: 'href', type: 'string', title: 'Address', description: 'A page on this site (e.g. /fees/), a full web address, tel: or mailto:', validation: (r) => r.required()}),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      title: 'Image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', type: 'string', title: 'Description for screen readers'}),
        defineField({name: 'link', type: 'string', title: 'Link (optional)', description: 'Makes the image clickable: a page on this site (e.g. /fees/), a full web address or a PDF'}),
      ],
    }),
    defineArrayMember({
      type: 'object',
      name: 'button',
      title: 'Button link',
      fields: [
        defineField({name: 'text', type: 'string', title: 'Button text', validation: (r) => r.required()}),
        defineField({name: 'href', type: 'string', title: 'Link', description: 'A page on this site (e.g. /fees/) or a full web address', validation: (r) => r.required()}),
      ],
      preview: {select: {title: 'text', subtitle: 'href'}},
    }),
    defineArrayMember({
      type: 'object',
      name: 'youtube',
      title: 'YouTube video',
      fields: [
        defineField({name: 'url', type: 'url', title: 'YouTube address', validation: (r) => r.required()}),
        defineField({name: 'title', type: 'string', title: 'Title'}),
      ],
      preview: {select: {title: 'title', subtitle: 'url'}},
    }),
  ],
})
