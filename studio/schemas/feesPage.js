import {defineArrayMember, defineField, defineType} from 'sanity'

const feeRow = defineArrayMember({
  type: 'object',
  name: 'feeRow',
  fields: [
    defineField({name: 'name', type: 'string', title: 'Appointment', validation: (r) => r.required()}),
    defineField({name: 'detail', type: 'string', title: 'Detail', description: 'Small line under the name, e.g. Under 6 minutes'}),
    defineField({name: 'fee', type: 'string', title: 'Fee', description: 'e.g. $109 or $286–$312'}),
    defineField({name: 'rebate', type: 'string', title: 'Medicare rebate'}),
    defineField({name: 'gap', type: 'string', title: 'Out-of-pocket'}),
  ],
  preview: {select: {title: 'name', subtitle: 'fee'}},
})
const qa = defineArrayMember({
  type: 'object',
  name: 'qa',
  fields: [
    defineField({name: 'question', type: 'string', title: 'Question'}),
    defineField({name: 'answer', type: 'text', rows: 4, title: 'Answer'}),
  ],
  preview: {select: {title: 'question'}},
})
const strings = (name, title, description) => defineField({name, title, description, type: 'array', of: [defineArrayMember({type: 'string'})]})

export default defineType({
  name: 'feesPage',
  title: 'Fees',
  type: 'document',
  groups: [
    {name: 'skin', title: 'Skin checks & TBM', default: true},
    {name: 'gp', title: 'GP & telehealth'},
    {name: 'bulk', title: 'Bulk billing'},
    {name: 'info', title: 'Payment, FAQs & fine print'},
  ],
  fields: [
    defineField({
      name: 'glance', type: 'array', group: 'skin', title: 'Price cards at the top', validation: (r) => r.max(2),
      of: [defineArrayMember({type: 'object', fields: [
        defineField({name: 'title', type: 'string', title: 'Title'}),
        defineField({name: 'price', type: 'string', title: 'Price'}),
        defineField({name: 'detail', type: 'string', title: 'Line under the price'}),
      ], preview: {select: {title: 'title', subtitle: 'price'}}})],
    }),
    defineField({name: 'skinRows', type: 'array', group: 'skin', title: 'Skin cancer detection fees', of: [feeRow]}),
    {...strings('skinNotes', 'Notes under the skin check table'), group: 'skin'},
    defineField({name: 'tbmFee', type: 'string', group: 'skin', title: 'Total Body Mapping component', description: 'e.g. $110 including GST'}),
    defineField({name: 'gpRows', type: 'array', group: 'gp', title: 'GP consultations (Mon–Fri 8am–5pm)', of: [feeRow]}),
    defineField({name: 'telehealthRows', type: 'array', group: 'gp', title: 'Telehealth consultations', of: [feeRow]}),
    defineField({name: 'telehealthNote', type: 'text', rows: 3, group: 'gp', title: 'Note under the telehealth table'}),
    defineField({
      name: 'bulkHighlights', type: 'array', group: 'bulk', title: 'Bulk-billed highlights (green panel)', validation: (r) => r.max(4),
      of: [defineArrayMember({type: 'object', fields: [
        defineField({name: 'title', type: 'string', title: 'Title'}),
        defineField({name: 'detail', type: 'string', title: 'Detail'}),
      ], preview: {select: {title: 'title', subtitle: 'detail'}}})],
    }),
    {...strings('bulkBilled', 'Everything we bulk bill'), group: 'bulk'},
    defineField({
      name: 'payment', type: 'array', group: 'info', title: 'Payment & cancellations cards', validation: (r) => r.max(3),
      of: [defineArrayMember({type: 'object', fields: [
        defineField({name: 'title', type: 'string', title: 'Title'}),
        defineField({name: 'text', type: 'text', rows: 3, title: 'Text'}),
      ], preview: {select: {title: 'title'}}})],
    }),
    defineField({name: 'faqs', type: 'array', group: 'info', title: 'Fees FAQs', of: [qa]}),
    {...strings('importantInfo', 'Important information'), group: 'info'},
  ],
  preview: {prepare: () => ({title: 'Fees'})},
})
