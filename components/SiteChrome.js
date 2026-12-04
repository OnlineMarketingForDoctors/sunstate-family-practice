// The header, footer, back-to-top button and video lightbox shared by every page.
// Behaviour (menu, sliders, lightbox) comes from /assets/main.js.

const PHONE_ICON =
  'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z'

const Icon = ({d}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
)

export function SiteHeader({site, section}) {
  return (
    <header className="site-header" id="top" data-header="">
      <div className="hdr">
        <a className="hdr__logo" href="/" aria-label="Sunstate Family Practice and Skin Cancer Clinic, home">
          <img src="/assets/img/logo.webp" alt="Sunstate Family Practice & Skin Cancer Clinic" width="1900" height="868" />
        </a>
        <a className="btn btn--green hdr__booknow" href={site.HOTDOC} target="_blank" rel="noopener">Book now</a>

        <nav className="hdr__nav" id="site-nav" aria-label="Main">
          <ul>
            {site.NAV.map((item) => (
              <li key={item.href} className={item.children ? 'has-sub' : undefined}>
                <a href={item.href} {...(section === item.href ? {className: 'is-current', 'aria-current': 'page'} : {})}>{item.label}</a>
                {item.children && (
                  <>
                    <button className="sub-toggle" type="button" aria-expanded="false" aria-label={`Show ${item.label} pages`}>
                      <Icon d="M7.4 8.6L12 13.2l4.6-4.6L18 10l-6 6-6-6z" />
                    </button>
                    <ul className="sub">
                      {item.children.map((c) => (
                        <li key={c.label}><a href={c.href}>{c.label}</a></li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className="hdr__nav-cta">
            <a className="btn btn--green" href={site.HOTDOC} target="_blank" rel="noopener">Book online</a>
            <a className="hdr__nav-phone" href={site.TEL}>Call {site.PHONE}</a>
          </div>
        </nav>

        <a className="hdr__phone" href={site.TEL}>
          <span className="hdr__phone-label">Call us</span>
          <span className="hdr__phone-num">{site.PHONE}</span>
        </a>
        <a className="btn btn--green hdr__book" href={site.HOTDOC} target="_blank" rel="noopener">Book online</a>

        <div className="hdr__icons">
          <a className="icon-btn" href={site.TEL} aria-label={`Call ${site.PHONE}`}>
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
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <img src="/assets/img/logo.webp" alt="Sunstate Family Practice & Skin Cancer Clinic" width="1900" height="868" loading="lazy" />
          <ul className="social">
            {SOCIAL.filter(([key]) => site[key]).map(([key, label, d]) => (
              <li key={key}>
                <a href={site[key]} target="_blank" rel="noopener" aria-label={label}><Icon d={d} /></a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Contact</h3>
          <p>
            {site.ADDRESS}
            <br />
            <a href={site.TEL}>{site.PHONE}</a>
            <br />
            After Hours: <a href={`tel:${site.AFTER_HOURS.replaceAll(' ', '')}`}>{site.AFTER_HOURS}</a>
            <br />
            <a href={`mailto:${site.EMAIL}`}>{site.EMAIL}</a>
          </p>
        </div>
        <div>
          <h3>Services</h3>
          <ul className="footer__links">
            <li><a href="/total-body-mapping-victoria-point/">Total Body Mapping</a></li>
            <li><a href="/chronic-disease-management/">Chronic Disease Management</a></li>
            <li><a href="/ear-micro-suction/">Ear Micro Suction</a></li>
            <li><a href="/skin-checks/">Skin Cancer Checks</a></li>
          </ul>
        </div>
        <div>
          <h3>Quick Links</h3>
          <ul className="footer__links">
            <li><a href="/privacy-policy/">Website Privacy Policy</a></li>
            <li><a href="/clinic-privacy-policy/">Clinic Privacy Policy</a></li>
            <li><a href="/fees/">Practice Fees</a></li>
            <li><a href="/terms/">Terms</a></li>
            <li><a href="/careers/">Careers</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer__areas">
        <h3>Suburbs We Service</h3>
        <ul>
          {Object.entries(site.SUBURBS).map(([slug, s]) => (
            <li key={slug}><a href={`/${slug}/`}>{s.name}</a></li>
          ))}
        </ul>
      </div>
      <div className="wrap footer__legal">
        <div className="footer__legal-row">
          <p className="disclaimer">
            <strong>Medical disclaimer.</strong> The information on this website is general in nature and is not a substitute for individual medical advice. Any surgical or invasive procedure, including biopsy and excision, carries risks. Before proceeding, you may wish to seek a second opinion from an appropriately qualified health practitioner. Some images on this website are illustrative.
          </p>
          <img className="footer__agpal" src="/assets/img/agpal.webp" alt="Proudly AGPAL accredited: our commitment to your safety and care" width="694" height="262" loading="lazy" />
        </div>
        <div className="footer__bottom">
          <p>© <span data-year="">2026</span> Sunstate Family Practice &amp; Skin Cancer Clinic</p>
          <p>Powered by <a href="https://onlinemarketingfordoctors.com/" target="_blank" rel="noopener">Online Marketing For Doctors</a></p>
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
