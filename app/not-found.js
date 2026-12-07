// The page shown for addresses that don't exist (written to out/404.html, which Vercel serves with a 404 status).
// Its content is the "/404/" page: sections in Sanity (Pages > Page not found) or content/pages.json.
import {getSite} from '../lib/site/pages.js'
import {SitePage} from './[[...slug]]/page.js'

export async function generateMetadata() {
  const page = (await getSite()).pages.get('/404/')
  return {title: page.title, ...(page.description ? {description: page.description} : {})}
}

// no hero preload: Next includes this page in every page's build, and its preload would load on every page
export default async function NotFound() {
  const {pages, site} = await getSite()
  return <SitePage page={pages.get('/404/')} site={site} preloadHero={false} />
}
