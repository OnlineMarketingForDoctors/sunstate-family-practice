import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemas'
import {structure, SINGLETONS} from './structure'

export default defineConfig({
  name: 'sunstate',
  title: 'Sunstate Family Practice',
  projectId: '7kczfaut',
  dataset: 'production',
  basePath: '/studio',
  plugins: [structureTool({structure}), visionTool()],
  schema: {
    types: schemaTypes,
    // singletons can't be created again from the "new document" menu
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    actions: (actions, {schemaType}) =>
      SINGLETONS.includes(schemaType) ? actions.filter(({action}) => !['duplicate', 'delete', 'unpublish'].includes(action)) : actions,
  },
})
