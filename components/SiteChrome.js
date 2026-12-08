// The header, footer, back-to-top button and video lightbox shared by every page.
// Behaviour (menu, sliders, lightbox) comes from /assets/main.js.
// External links open in a new tab with rel="noopener nofollow" (extLink, lib/site/links.js).
import {extLink, externalLinks} from '../lib/site/links.js'
import {srcsetFor} from '../lib/site/images.js'

const PHONE_ICON =
  'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z'

const Icon = ({d}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
)

/** A logo or badge image: {src, alt, w, h} (no size attributes when an editor's image has no known size). */
// sizes: how wide the image is shown, so the browser picks a small copy (srcsetFor, lib/site/images.js)
const Pic = ({x, sizes, ...rest}) => {
  const srcSet = sizes && srcsetFor(x.src)
  return <img src={x.src} alt={x.alt || ''} {...(x.w ? {width: x.w, height: x.h} : {})} {...(srcSet ? {srcSet, sizes} : {})} {...rest} />
}

export function SiteHeader({site, section}) {
  const H = site.HEADER
  return (
    <header className="site-header" id="top" data-header="">
      <div className="hdr">
        <a className="hdr__logo" href="/" aria-label={H.homeLabel}>
          <Pic x={H.logo} sizes="130px" />
        </a>
        <a className="btn btn--green hdr__booknow" href={site.HOTDOC} {...extLink(site.HOTDOC)}>{H.bookNow}</a>

        <nav className="hdr__nav" id="site-nav" aria-label="Main">
          <ul>
            {site.NAV.map((item) => (
              <li key={item.label + item.href} className={item.children?.length ? 'has-sub' : undefined}>
                <a href={item.href} {...extLink(item.href)} {...(section === item.href ? {className: 'is-current', 'aria-current': 'page'} : {})}>{item.label}</a>
                {item.children?.length > 0 && (
                  <>
                    <button className="sub-toggle" type="button" aria-expanded="false" aria-label={`Show ${item.label} pages`}>
                      <Icon d="M7.4 8.6L12 13.2l4.6-4.6L18 10l-6 6-6-6z" />
                    </button>
                    <ul className="sub">
                      {item.children.map((c) => (
                        <li key={c.label}>
                          <a href={c.href} {...extLink(c.href)}>{c.label}</a>
                          {c.children?.length > 0 && (
                            <ul className="sub2">
                              {c.children.map((g) => (
                                <li key={g.label}><a href={g.href} {...extLink(g.href)}>{g.label}</a></li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className="hdr__nav-cta">
            <a className="btn btn--green" href={site.HOTDOC} {...extLink(site.HOTDOC)}>{H.bookOnline}</a>
            <a className="hdr__nav-phone" href={site.TEL}>{`${H.callPrefix} ${site.PHONE}`}</a>
          </div>
        </nav>

        <a className="hdr__phone" href={site.TEL}>
          <span className="hdr__phone-label">{H.callLabel}</span>
          <span className="hdr__phone-num">{site.PHONE}</span>
        </a>
        <a className="btn btn--green hdr__book" href={site.HOTDOC} {...extLink(site.HOTDOC)}>{H.bookOnline}</a>

        <div className="hdr__icons">
          <a className="icon-btn" href={site.TEL} aria-label={`${H.callPrefix} ${site.PHONE}`}>
            <Icon d={PHONE_ICON} />
          </a>
          <button className="icon-btn hdr__burger" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu" data-burger="">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  )
}

const SOCIAL = [
  ['FACEBOOK', 'Facebook', 'M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z'],
  ['YOUTUBE', 'YouTube', 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z'],
  ['INSTAGRAM', 'Instagram', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2.2c-2.7 0-3 0-4 .1-1 0-1.7.2-2.3.5-.6.2-1.2.6-1.7 1.1s-.9 1-1.1 1.7c-.3.6-.4 1.3-.5 2.3 0 1-.1 1.3-.1 4s0 3 .1 4c0 1 .2 1.7.5 2.3.2.6.6 1.2 1.1 1.7s1 .9 1.7 1.1c.6.3 1.3.4 2.3.5 1 0 1.3.1 4 .1s3 0 4-.1c1 0 1.7-.2 2.3-.5.6-.2 1.2-.6 1.7-1.1s.9-1 1.1-1.7c.3-.6.4-1.3.5-2.3 0-1 .1-1.3.1-4s0-3-.1-4c0-1-.2-1.7-.5-2.3-.2-.6-.6-1.2-1.1-1.7s-1-.9-1.7-1.1c-.6-.3-1.3-.4-2.3-.5-1 0-1.3-.1-4-.1zm0 1.8c2.7 0 3 0 4 .1.9 0 1.4.2 1.8.3.4.2.7.4 1.1.7.3.3.6.7.7 1.1.1.3.3.8.3 1.8.1 1 .1 1.3.1 4s0 3-.1 4c0 .9-.2 1.4-.3 1.8-.2.4-.4.7-.7 1.1-.3.3-.7.6-1.1.7-.3.1-.8.3-1.8.3-1 .1-1.3.1-4 .1s-3 0-4-.1c-.9 0-1.4-.2-1.8-.3-.4-.2-.7-.4-1.1-.7-.3-.3-.6-.7-.7-1.1-.1-.3-.3-.8-.3-1.8-.1-1-.1-1.3-.1-4s0-3 .1-4c0-.9.2-1.4.3-1.8.2-.4.4-.7.7-1.1.3-.3.7-.6 1.1-.7.3-.1.8-.3 1.8-.3 1-.1 1.3-.1 4-.1z'],
]

export function SiteFooter({site}) {
  const F = site.FOOTER
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Pic x={site.HEADER.logo} sizes="240px" loading="lazy" />
          <ul className="social">
            {SOCIAL.filter(([key]) => site[key]).map(([key, label, d]) => (
              <li key={key}>
                <a href={site[key]} {...extLink(site[key])} aria-label={label}><Icon d={d} /></a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{F.contactTitle}</h3>
          <p>
            {site.ADDRESS}
            <br />
            <a href={site.TEL}>{site.PHONE}</a>
            <br />
            {F.afterHoursLabel} <a href={`tel:${site.AFTER_HOURS.replaceAll(' ', '')}`}>{site.AFTER_HOURS}</a>
            <br />
            <a href={`mailto:${site.EMAIL}`}>{site.EMAIL}</a>
          </p>
        </div>
        {F.columns.map((col, i) => (
          <div key={i}>
            <h3>{col.title}</h3>
            <ul className="footer__links">
              {(col.links || []).map((l, j) => (
                <li key={j}><a href={l.href} {...extLink(l.href)}>{l.label}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap footer__areas">
        <h3>{F.suburbsTitle}</h3>
        <ul>
          {Object.entries(site.SUBURBS).map(([slug, s]) => (
            <li key={slug}><a href={`/${slug}/`}>{s.name}</a></li>
          ))}
        </ul>
      </div>
      <div className="wrap footer__legal">
        <div className="footer__legal-row">
          <p className="disclaimer" dangerouslySetInnerHTML={{__html: externalLinks(F.disclaimer)}} />
          {F.badge?.src && <Pic x={F.badge} className="footer__agpal" sizes="220px" loading="lazy" />}
        </div>
        <div className="footer__bottom">
          <p>© <span data-year="">{new Date().getFullYear()}</span> {F.copyright}{F.sitemapLabel && <> · <a href="/sitemap/">{F.sitemapLabel}</a></>}</p>
          {F.poweredByName && <p className="footer__powered">{F.poweredByIcon?.src && <Pic x={F.poweredByIcon} className="footer__powered-icon" loading="lazy" />}{F.poweredByLabel} <a href={F.poweredByUrl} {...extLink(F.poweredByUrl)}>{F.poweredByName}</a></p>}
        </div>
      </div>
    </footer>
  )
}

export function ToTop() {
  return (
    <a className="to-top" href="#top" aria-label="Back to top" data-to-top="">
      <Icon d="M12 5l-7 7 1.4 1.4L11 8.8V20h2V8.8l4.6 4.6L19 12z" />
    </a>
  )
}

export function Lightbox() {
  return (
    <div className="lightbox" data-lightbox="" hidden>
      <div className="lightbox__backdrop" data-lightbox-close=""></div>
      <div className="lightbox__dialog" role="dialog" aria-modal="true" aria-label="Video">
        <button className="lightbox__close" type="button" data-lightbox-close="" aria-label="Close video">
          <Icon d="M6.4 5L5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z" />
        </button>
        <div className="lightbox__frame" data-lightbox-frame=""></div>
      </div>
    </div>
  )
}
