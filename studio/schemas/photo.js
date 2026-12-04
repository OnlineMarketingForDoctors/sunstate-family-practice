import {defineField, defineType} from 'sanity'

// A photo with its screen-reader description. Photos imported from the original site remember their file
// (localSrc/localRef), so the site keeps serving its own copy until an editor picks a new image.
export default defineType({
  name: 'photo',
  title: 'Photo',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'alt', type: 'string', title: 'Description for screen readers', description: 'Leave empty for purely decorative photos'}),
    defineField({name: 'localSrc', type: 'string', hidden: true, readOnly: true}),
    defineField({name: 'localRef', type: 'string', hidden: true, readOnly: true}),
  ],
})
