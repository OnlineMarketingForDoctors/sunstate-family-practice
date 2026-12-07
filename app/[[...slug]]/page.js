// Every page of the site, generated at build time from content/ or Sanity (see lib/site/pages.js).
import Script from 'next/script'
import {preload} from 'react-dom'
import {notFound} from 'next/navigation'
import {getSite} from '../../lib/site/pages.js'
import {SiteHeader, SiteFooter, ToTop, Lightbox} from '../../components/SiteChrome.js'

export const dynamicParams = false

const pathOf = (slug) => (slug?.length ? `/${slug.join('/')}/` : '/')

export async function generateStaticParams() {
  const {pages} = await getSite()
  // the 404 page is served by app/not-found.js, not at its own address
  return [...pages.keys()].filter((p) => p !== '/404/').map((p) => ({slug: p === '/' ? [] : p.split('/').filter(Boolean)}))
}

export async function generateMetadata({params}) {
  const {slug} = await params
  const p = pathOf(slug)
  const {pages, site} = await getSite()
  const page = pages.get(p)
  if (!page) return {}
  // addresses on the live domain: the canonical says which address search engines should list (not this preview's)
  const abs = (u) => (/^https?:/.test(u) ? u : site.LIVE.replace(/\/+$/, '') + u)
  const img = page.image
  return {
    title: page.title,
    ...(page.description ? {description: page.description} : {}),
    alternates: {canonical: abs(p)},
    openGraph: {
      title: page.title,
      ...(page.description ? {description: page.description} : {}),
      url: abs(p),
      siteName: 'Sunstate Family Practice',
      locale: 'en_AU',
      type: page.kind === 'post' ? 'article' : 'website',
      ...(img ? {images: [{url: abs(img.src), width: img.width, height: img.height, ...(img.alt ? {alt: img.alt} : {})}]} : {}),
    },
    twitter: {card: img ? 'summary_large_image' : 'summary'},
    // a page hidden from search engines in Sanity stays noindex even when the root layout allows indexing
    ...(page.noindex ? {robots: {index: false, follow: false}} : {}),
  }
}

export default async function Page({params}) {
  const {slug} = await params
  const p = pathOf(slug)
  if (p === '/404/') notFound()
  const {pages, site} = await getSite()
  return <SitePage page={pages.get(p)} site={site} />
}

/** A built page inside the site's header and footer. */
export async function SitePage({page, site, preloadHero = true}) {
  if (!page) notFound()
  const pre = page.preload
  if (preloadHero && pre) preload(pre.href, {as: 'image', ...(pre.srcSet ? {imageSrcSet: pre.srcSet, imageSizes: pre.sizes || '100vw'} : {})})
  return (
    <>
      {page.jsonld && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: page.jsonld}} />}
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader site={site} section={page.section} />
      <main id="main" dangerouslySetInnerHTML={{__html: page.main}} />
      <SiteFooter site={site} />
      <ToTop />
      <Lightbox />
      <Script src="/assets/main.js" strategy="afterInteractive" />
    </>
  )
}
