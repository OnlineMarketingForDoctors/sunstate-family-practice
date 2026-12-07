# Sunstate Family Practice website

## The site must not be indexed by search engines

This site must stay out of search results until the owner explicitly says otherwise. Every change must keep all three layers below in place:

1. **HTTP header:** `vercel.json` sends `X-Robots-Tag: noindex, nofollow` on every path. Don't remove or narrow it.
2. **Meta tag:** every HTML page, template and layout includes
   `<meta name="robots" content="noindex, nofollow">` in its `<head>`. If you use a framework, put it in the root layout so no page can miss it.
3. **No sitemap:** don't generate a `sitemap.xml` or submit the site to search consoles.

**Pages hidden from search engines for good:** pages, news articles and doctors have a "Hide from search engines" setting in Sanity (`noindex`, in the SEO tab), stored as `noindex` on each built page. `generateMetadata` in `app/[[...slug]]/page.js` then sets `noindex, nofollow` on that page whatever the root layout says, so these pages stay hidden after the site goes live. `/thank-you-contact/` is one of them. When the site goes live, only the root layout's robots setting and the `vercel.json` header change; keep this per-page setting.

**The `/sitemap/` page** (`page-sitemap`, "Sitemap" under Pages, linked from the footer after the copyright line) is an ordinary HTML page for visitors, not an XML sitemap. Its Sitemap section (`sitemapSection`) lists every page, service, suburb, doctor and news article automatically, leaving out pages with "Hide from search engines" ticked, the 404 page and the old WordPress category archives (`sitemapGroups()` in `lib/site/pages.js`). Pages containing it are built after all the others.

**`/llms.txt`** (a Markdown guide to the site for AI assistants, https://llmstxt.org) is written at build time by `app/llms.txt/route.js` from `llmsTxt()` in `lib/site/llms.js`: clinic details from Site settings, then the same pages as the `/sitemap/` page (hidden pages left out) with their SEO descriptions, news articles under "Optional". It is not a sitemap and doesn't change the noindex layers.

Don't add `Disallow: /` to `robots.txt`. A crawler that is blocked from fetching a page never sees its noindex header or tag, so the URL can still show up in results. If you add a `robots.txt`, leave crawling allowed.

## How the site is built

The site is a Next.js app (App Router) exported as static files (`output: 'export'` in `next.config.mjs`):

```
npm install
npx next build      # writes the site to out/
npx next dev        # local preview at http://localhost:3000
```

- `app/layout.js` is the root layout: the shared `<head>`, including the robots noindex metadata, so no page can miss it.
- `app/[[...slug]]/page.js` generates every page at build time from `lib/site/pages.js`, and wraps it in the header and footer from `components/SiteChrome.js`.
- `lib/site/pages.js` builds every page: content pages (the homepage included) from their page sections, plus doctors, news and Fees. `lib/site/sections.js` renders each page section type, `lib/site/render.js` holds the shared layouts, and `lib/site/templates.js` holds the homepage section layouts (`HOME_SECTIONS`) and the hand-built Fees page body.
- Content comes from `content/live.json` (extracted from the live WordPress site), `content/pages.json` (each content page's sections, the homepage's under `/`), `content/home.json`, `content/handmade.json` (homepage and Fees metadata) and `content/fees.json`. `lib/site/sitedata.js` holds the navigation (`NAV`), the header and footer defaults (`HEADER`, `FOOTER`) and the shared texts (`MAP`, `CTA`, `QUICK`, `FORM`); `applyChrome` in `lib/site/pages.js` lays Site settings over them. Never hard-code the phone, booking link or map link in a template: use `S.PHONE`, `S.TEL`, `S.HOTDOC`, `S.MAP`, doctors, services, suburbs and news topics (the topics' local defaults; in Sanity they are `newsCategory` documents, and each article's `topic` references one).
- External links (any other website) open in a new tab with `rel="noopener nofollow"`: `externalLinks()` in `lib/site/links.js` adds both to every page's HTML in `write()`, and `extLink()` does the same for the header and footer. Links to this site (relative or on its own domains), `tel:` and `mailto:` are left alone.
- Static files (styles, `main.js`, images, public PDFs) live in `public/assets/` and are served at `/assets/...`.
- Pages keep the live site's URL paths (for example `/about-us/`). Old URLs the live site redirects are mirrored in `vercel.json` and in `REDIRECTS` in `lib/site/render.js`.

## Content managed in Sanity

Site settings (clinic details and the Google Maps link and embed; every text, link and image of the header, main menu and footer; and the texts repeated across pages: the closing call to action, the quick links bar and the text around the contact form; in Clinic details, Header, Menu, Footer, Call to action, Quick links bar and Contact form tabs), the homepage, the Fees page, doctors, news articles, news categories and the text of the content pages (services, suburbs, about, contact, booking, careers, feedback, legal, the FAQs page with its questions, and the Doctors page intro) are edited in Sanity (project `7kczfaut`, dataset `production`), not in this repo. The Studio is in `studio/` and is published with the site at `/studio`.

- Vercel runs `tools/vercel-build.sh`: it builds the Studio into `public/studio`, then runs `next build` with `SANITY_READ_TOKEN` set, so that content comes from Sanity (`lib/site/sanity.js`). Only `out/` is served. A Sanity webhook calls a Vercel deploy hook, so publishing in Sanity rebuilds the site.
- With the token set, the build fails if Sanity can't be read, so stale content is never published. Without it (local builds) the build uses the content in `content/` and `lib/site/sitedata.js`. Change that content in Sanity; a repo edit to it is overwritten on the next Vercel build.
- Page documents (`page`, ids `page-<slug>`) are built from **page sections** (`sections`), in order, keyed by `path`. Each section type (Hero, Statement, Content, Banner, Call to action and so on) is defined in `studio/schemas/sections.js` and rendered by the matching function in `lib/site/sections.js`; keep the two in step when adding a type. The Content section has a Layout (photo beside text, text on a photo, checklist, cards, comparison, numbered steps, questions and answers). Editors add, remove and reorder sections; they can't create or delete pages, so add new ones from code (a key in `content/pages.json` and a `page` document).
- Pages and news articles have two tabs in the Studio: Content and SEO.
- `content/pages.json` holds the sections for local builds, in the same shape as Sanity's after `sectionFromSanity` in `lib/site/pages.js` (rich text as build blocks, photos as addresses). A page whose `sections` are empty in Sanity falls back to it.
- The 404 page is the `page-404` page document (path `/404/`, "Page not found" under Pages), built like any page. `app/not-found.js` renders it into `out/404.html`, which Vercel serves for missing addresses; `/404/` is left out of `generateStaticParams`.
- The contact form (homepage and Contact page) is a LeadConnector form in an iframe (`contactForm()` in `lib/site/render.js`; form ID in Site settings). Its fields, messages and redirect are set up in LeadConnector. Its `form_embed.js` script sizes the iframe to the form; page content is inserted as HTML, where scripts don't run, so `app/[[...slug]]/page.js` loads the script on pages that contain the form.
- `/thank-you-contact/` (`page-thank-you-contact`, "Thank you (contact form)" under Pages) is where the contact form should send people after they submit it. The redirect is set in LeadConnector, not here.
- Content shared by several pages has its own documents: Site settings, Fees (the Fees page and the homepage's fee summary) and Doctors (their own pages, the Doctors page, the homepage and doctor rails). Content used on one page lives in that page: the FAQs page's questions are the `items` of its FAQ list section (each keeps its `anchor`, used by links such as `/faqs/#bulkbill`) and also feed the page's FAQPage structured data.
- The homepage is the `page-home` page document (path `/`, listed under Pages in the Studio). Besides the usual section types it has its own homepage section types (`homeHeroSection`, `homeStagesSection` and so on, in `studio/schemas/homeSections.js`, rendered by `HOME_SECTIONS` in `lib/site/templates.js`). These keep Sanity's shape (they skip `sectionFromSanity`) and are laid over their defaults in `content/home.json` field by field, so any empty field keeps the default; `content/pages.json` lists only their order under `/`. Its SEO title and description fall back to `content/handmade.json`. Phone, booking link, address and Facebook link come from Site settings.
- Photos use the `photo` type (image plus alt text); inline images in rich text have their own Alt text field. Every image gets an alt attribute: `fillAlts()` in `lib/site/alt.js` (run by `write()`) fills each `alt=""` from, in order, the alt text an editor entered for that image anywhere in Sanity, a default from the content (doctor's name, article title, service or suburb name, video title), then `content/image-alts.json` (descriptions of the site's own photos, including those placed by code; add new local photos there). Images inside an `aria-hidden="true"` container (background photos behind text) stay `alt=""` on purpose.
- Imported photos keep `localSrc`/`localRef`: the build serves the site's own copy (so photo de-duplication keeps working) until an editor swaps the image.
- To check a build against Sanity offline, save the query result (`QUERY` in `lib/site/sanity.js`) to a file and build with `SANITY_CONTENT_FILE=<file>`.
- Structured data (JSON-LD) is built for every page from its content by `pageSchema()` in `lib/site/schema.js`, called from `write()` in `lib/site/pages.js`: MedicalClinic/LocalBusiness on the homepage only (from Site settings: phone, address, hours, map link, social links; suburbs from the suburb pages), WebPage on every page, MedicalProcedure on service pages (the pages in `S.SERVICES`), on suburb pages (the pages in `S.SUBURBS`) the suburb as a Place that the page is about and the clinic serves, plus the services its service cards show, Article on news articles, FAQPage wherever the page has questions and answers (FAQ list, homepage FAQ, the Content section's questions layout, Fees), and a BreadcrumbList from the page's breadcrumb. Addresses use the live domain (`S.LIVE`). Facts that aren't content (coordinates, founding date, specialties, extra areas served) are constants at the top of `schema.js`.
- Interface labels and buttons in page bodies, the hero video, the suburb list (also listed in the footer) and the doctors' order stay in code.
- Never commit a Sanity token.
- `public/studio/index.html` gets the noindex meta tag at build time; the `X-Robots-Tag` header covers the Studio as well.
