// /llms.txt, written at build time from the site's content (lib/site/llms.js).
import {getSite} from '../../lib/site/pages.js'

export const dynamic = 'force-static'

export async function GET() {
  const {llms} = await getSite()
  return new Response(llms, {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
}
