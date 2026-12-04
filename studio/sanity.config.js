import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemas'
import {structure, SINGLETONS, FIXED} from './structure'

export default defineConfig({
  name: 'sunstate',
  title: 'Sunstate Family Practice',
  projectId: '7kczfaut',
  dataset: 'production',
  plugins: [structureTool({structure}), visionTool()],
  schema: {
    types: schemaTypes,
    // singletons and pages can't be created from the "new document" menu
    templates: (templates) => templates.filter(({schemaType}) => ![...SINGLETONS, ...FIXED].includes(schemaType)),
  },
  document: {
    actions: (actions, {schemaType}) =>
      [...SINGLETONS, ...FIXED].includes(schemaType) ? actions.filter(({action}) => !['duplicate', 'delete', 'unpublish'].includes(action)) : actions,
  },
})
