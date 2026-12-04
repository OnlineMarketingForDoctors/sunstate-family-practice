import {defineArrayMember, defineField, defineType} from 'sanity'

export default defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({name: 'phone', type: 'string', title: 'Phone number', description: 'As shown on the site, e.g. (07) 3207 7744', validation: (r) => r.required()}),
    defineField({name: 'afterHours', type: 'string', title: 'After-hours number', initialValue: '134 100'}),
    defineField({name: 'fax', type: 'string', title: 'Fax'}),
    defineField({name: 'email', type: 'string', title: 'Reception email'}),
    defineField({name: 'address', type: 'string', title: 'Street address'}),
    defineField({name: 'bookingUrl', type: 'url', title: 'Online booking (HotDoc) address'}),
    defineField({
      name: 'hours',
      type: 'array',
      title: 'Consulting hours',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'days', type: 'string', title: 'Days', description: 'e.g. Mon to Thurs'}),
          defineField({name: 'times', type: 'string', title: 'Hours', description: 'e.g. 7.30am to 6.30pm'}),
        ],
        preview: {select: {title: 'days', subtitle: 'times'}},
      })],
    }),
    defineField({name: 'hoursNote', type: 'text', rows: 2, title: 'Note under the hours'}),
    defineField({name: 'facebook', type: 'url', title: 'Facebook'}),
    defineField({name: 'youtube', type: 'url', title: 'YouTube'}),
    defineField({name: 'instagram', type: 'url', title: 'Instagram'}),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
