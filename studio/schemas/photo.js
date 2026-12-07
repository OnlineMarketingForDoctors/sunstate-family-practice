import {defineField, defineType} from 'sanity'

// A photo with its screen-reader description. Photos imported from the original site remember their file
// (localSrc/localRef), so the site keeps serving its own copy until an editor picks a new image.
export default defineType({
  name: 'photo',
  title: 'Photo',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'alt', type: 'string', title: 'Alt text', description: 'Describes the photo for screen readers and search engines, wherever it appears on the site. Left empty, the site uses its default description of this photo'}),
    defineField({name: 'localSrc', type: 'string', hidden: true, readOnly: true}),
    defineField({name: 'localRef', type: 'string', hidden: true, readOnly: true}),
  ],
})
