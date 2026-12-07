// Root layout: the document head shared by every page.
// The site must stay out of search results: robots noindex is set here so no page can miss it
// (vercel.json also sends an X-Robots-Tag header on every path).

export const metadata = {
  robots: {index: false, follow: false},
  icons: {icon: {url: '/assets/img/favicon.png', type: 'image/png'}},
}

export default function RootLayout({children}) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <head>
        {/* the site's own fonts (@font-face in styles.css), fetched early so text doesn't change font after it shows */}
        <link rel="preload" href="/assets/fonts/red-hat-display-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/assets/fonts/red-hat-text-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="stylesheet" href="/assets/styles.css" />
        <script dangerouslySetInnerHTML={{__html: 'document.documentElement.classList.add("js")'}} />
      </head>
      <body>{children}</body>
    </html>
  )
}
