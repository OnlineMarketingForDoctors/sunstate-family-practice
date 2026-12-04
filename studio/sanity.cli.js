import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: '7kczfaut', dataset: 'production'},
  // the Studio is published with the website at /studio
  project: {basePath: '/studio'},
})
