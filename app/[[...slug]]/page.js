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
  return [...pages.keys()].map((p) => ({slug: p === '/' ? [] : p.split('/').filter(Boolean)}))
}

export async function generateMetadata({params}) {
  const {slug} = await params
  const page = (await getSite()).pages.get(pathOf(slug))
  if (!page) return {}
  return {
    title: page.title,
    ...(page.description ? {description: page.description} : {}),
    openGraph: {title: page.title, ...(page.description ? {description: page.description} : {})},
  }
}

export default async function Page({params}) {
  const {slug} = await params
  const {pages, site} = await getSite()
  const page = pages.get(pathOf(slug))
  if (!page) notFound()
  if (page.preload) preload(page.preload, {as: 'image'})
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
