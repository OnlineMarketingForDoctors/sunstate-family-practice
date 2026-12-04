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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:ital,wght@0,500;0,700;0,800;0,900;1,700&family=Red+Hat+Text:wght@400;500;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/styles.css" />
        <script dangerouslySetInnerHTML={{__html: 'document.documentElement.classList.add("js")'}} />
      </head>
      <body>{children}</body>
    </html>
  )
}
