import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'doctor',
  title: 'Doctor',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', title: 'Name', description: 'Including "Dr", e.g. Dr Lisa Scupham', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', title: 'Web address', description: 'The profile lives at /our-team/<this>/', options: {source: 'name'}, validation: (r) => r.required()}),
    defineField({name: 'order', type: 'number', title: 'Order on the team page', description: 'Lower numbers come first'}),
    defineField({name: 'photo', type: 'image', title: 'Headshot', options: {hotspot: true}, validation: (r) => r.required()}),
    defineField({name: 'qualifications', type: 'string', title: 'Qualifications'}),
    defineField({name: 'role', type: 'string', title: 'Role', description: 'e.g. Principal Doctor, GP Registrar'}),
    defineField({name: 'interests', type: 'string', title: 'Special interests', validation: (r) => r.required()}),
    defineField({name: 'consultingDays', type: 'string', title: 'Consulting days'}),
    defineField({name: 'newPatients', type: 'string', title: 'New patients', description: 'e.g. Yes · Not at the moment · Skin checks and Total Body Mapping only'}),
    defineField({name: 'note', type: 'string', title: 'Notice', description: 'Optional short notice on the profile, e.g. Currently on maternity leave'}),
    defineField({name: 'bio', type: 'richText', title: 'Biography'}),
    defineField({name: 'video', type: 'url', title: 'Introduction video (YouTube)'}),
    defineField({name: 'videoThumbnail', type: 'image', title: 'Video thumbnail', description: 'Optional; YouTube’s own still is used otherwise'}),
    defineField({name: 'seoTitle', type: 'string', title: 'Search result title', description: 'The profile’s title in the browser tab and in search results'}),
    defineField({name: 'seoDescription', type: 'text', rows: 3, title: 'Search result description'}),
    defineField({name: 'noindex', type: 'boolean', title: 'Hide from search engines', description: 'Keeps this page out of search results (adds a “noindex” robots tag), also once the rest of the site is open to search engines', initialValue: false}),
  ],
  orderings: [{title: 'Team page order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'interests', media: 'photo'}},
})
