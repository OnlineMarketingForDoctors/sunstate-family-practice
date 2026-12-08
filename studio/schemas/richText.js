import {defineArrayMember, defineField, defineType} from 'sanity'

// Body text used by doctors' bios, FAQ answers, news articles and pages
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
        defineField({name: 'alt', type: 'string', title: 'Alt text', description: 'Describes the image for screen readers and search engines. Left empty, the site uses its default description of this image'}),
        defineField({name: 'link', type: 'string', title: 'Link (optional)', description: 'Makes the image clickable: a page on this site (e.g. /fees/), a full web address or a PDF'}),
        // set by the import: the site keeps serving its own copy of the photo until it is replaced here
        defineField({name: 'localSrc', type: 'string', hidden: true, readOnly: true}),
        defineField({name: 'localRef', type: 'string', hidden: true, readOnly: true}),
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
      name: 'faqItem',
      title: 'Question and answer',
      fields: [
        defineField({name: 'question', type: 'string', title: 'Question', validation: (r) => r.required()}),
        defineField({
          name: 'answer',
          type: 'array',
          title: 'Answer',
          of: [defineArrayMember({
            type: 'block',
            styles: [{title: 'Paragraph', value: 'normal'}],
            lists: [{title: 'Bullets', value: 'bullet'}, {title: 'Numbered', value: 'number'}],
            marks: {
              decorators: [{title: 'Bold', value: 'strong'}, {title: 'Italic', value: 'em'}],
              annotations: [defineField({name: 'link', type: 'object', title: 'Link', fields: [defineField({name: 'href', type: 'string', title: 'Address'})]})],
            },
          })],
        }),
      ],
      preview: {select: {title: 'question'}},
    }),
    defineArrayMember({
      type: 'object',
      name: 'table',
      title: 'Table',
      fields: [
        defineField({name: 'headerRow', type: 'boolean', title: 'First row is a header', initialValue: true}),
        defineField({name: 'headerColumn', type: 'boolean', title: 'First column holds row labels', initialValue: true}),
        defineField({
          name: 'rows',
          type: 'array',
          title: 'Rows',
          description: 'Each row lists its cells from left to right. Give every row the same number of cells',
          of: [defineArrayMember({
            type: 'object',
            name: 'tableRow',
            title: 'Row',
            fields: [defineField({name: 'cells', type: 'array', title: 'Cells', of: [{type: 'text', rows: 2}]})],
            preview: {select: {cells: 'cells'}, prepare: ({cells}) => ({title: (cells || []).join(' | ')})},
          })],
          validation: (r) => r.required().min(1),
        }),
      ],
      preview: {select: {rows: 'rows'}, prepare: ({rows}) => ({title: 'Table', subtitle: ((rows || [])[0]?.cells || []).join(' | ')})},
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
