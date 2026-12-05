// The hand-built homepage and Fees page bodies (converted from the original templates).
import {S, hoursRows, fixLinks, ytId, addressLines, visitAddress} from './render.js'
import {jinjaE, v, e, escText} from './util.js'

const bb_icons = ["<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm-1 7h2a3 3 0 0 1 3 3v3h-2v7h-4v-7H8v-3a3 3 0 0 1 3-3z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 2h6v2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3V2zm1 2v2h4V4h-4zm-.6 9.6L8 15l3 3 5-5-1.4-1.4-3.6 3.6-1.6-1.6z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 21l-1.5-1.3C5.4 15.1 2 12.1 2 8.4 2 5.4 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.4 22 8.4c0 3.7-3.4 6.7-8.5 11.3L12 21zm-1-12v2H9v2h2v2h2v-2h2v-2h-2V9h-2z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 1l3 6 6.5.9-4.7 4.6 1.1 6.5L12 16l-5.9 3 1.1-6.5L2.5 7.9 9 7z\"/></svg>"]
const pay_icons = ["<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 1L3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4zm-2 16l-4-4 1.4-1.4 2.6 2.6 6.6-6.6L18 9l-8 8z\"/></svg>"]

/** Fee table rows. */
const rows = (list) =>
  (list || []).map((r) => `
            <tr><th scope="row">${jinjaE(r.name)}${r.detail ? `<span class="fee-sub">${jinjaE(r.detail)}</span>` : ''}</th><td data-label="Fee">${jinjaE(r.fee)}</td><td data-label="Medicare rebate*">${jinjaE(r.rebate)}</td><td data-label="Out-of-pocket">${jinjaE(r.gap)}</td></tr>`).join('') + '\n'

/** The principal doctor, Dr Ganter, from the doctor data. */
const principal = () => S.DOCTORS.find((d) => d.slug === 'dr-andrew-ganter-2') || S.DOCTORS[0]

// homepage text comes from content/home.json, or the homepage's sections in Sanity
const t = escText
const a = (s) => e(s || '')
const vid = (url) => ytId(url) || ''
/** a photo with its size attributes: {src, alt, w, h} */
const pic = (x, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${a(x.src)}" alt="${a(x.alt)}"${x.w ? ` width="${x.w}" height="${x.h}"` : ''} loading="lazy">`
/** paragraphs of HTML (links already made safe), on their own lines */
const paras = (list, sep) => (list || []).map((x) => `<p>${fixLinks(x)}</p>`).join(sep)

/** The homepage sections, in their usual order: each is one block of the homepage. `x` is the section's content
 * (content/home.json, or the section in Sanity); `ctx` has the page's news and the video for the TBM play button. */
export const HOME_SECTIONS = {
  hero: (x, ctx) => `
<!-- ============ HERO ============ -->
<section class="hero" aria-labelledby="hero-title">
  <video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="assets/img/video-poster.webp" data-hero-video
         data-src-desktop="/assets/video/hero.mp4" aria-hidden="true"></video>
  <div class="hero__shade" aria-hidden="true"></div>
  <div class="hero__inner">
    <div class="hero__copy">
      <p class="hero__welcome"><span class="pulse-dot" aria-hidden="true"></span>${t(x.pill)}</p>
      <h1 id="hero-title" class="hero__title">${t(x.title)}</h1>
      <div class="hero__inline" data-inline-video data-video-id="${vid(x.video)}">
        <video muted loop playsinline preload="none" poster="assets/img/video-poster.webp" data-src="/assets/video/hero-mobile.mp4" aria-hidden="true"></video>
        <button class="hero__inline-sound" type="button" aria-label="Watch the video with sound">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>Watch with sound
        </button>
      </div>
      <p class="hero__sub">${t(x.text)}</p>
      <div class="hero__actions">
        <a class="btn btn--green btn--lg" href="${S.HOTDOC}" target="_blank" rel="noopener">Book online</a>
        <a class="btn btn--glass btn--lg" href="${S.TEL}">Call ${S.PHONE}</a>
      </div>
    </div>
  </div>
  <button class="hero__play" type="button" data-lightbox-open data-video-id="${vid(x.video)}" aria-haspopup="dialog">
    <span class="hero__play-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
    <span class="hero__play-label">${t(x.videoLabel)}</span>
  </button>
</section>

<!-- ============ QUICK BAR (overlaps hero) ============ -->
<div class="quick">
  <div class="wrap">
    <ul class="quick__bar">
      <li>
        <a href="${S.HOTDOC}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm-2 8h14v10H5V10zm2 2v2h2v-2H7zm4 0v2h2v-2h-2z"/></svg>
          <span><strong>Make an online booking</strong>Choose your doctor and time</span>
        </a>
      </li>
      <li>
        <a href="${S.TEL}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z"/></svg>
          <span><strong>${v(S.PHONE)}</strong>After hours: ${v(S.AFTER_HOURS)}</span>
        </a>
      </li>
      <li>
        <a href="https://maps.google.com/?cid=17006677294030981847" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>
          <span><strong>${t(S.ADDRESS)}</strong>Get directions</span>
        </a>
      </li>
      <li>
        <a href="/fees/">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.9V19h-2v-1.1c-1.6-.3-2.9-1.3-3-2.9h2c.1.8.9 1.4 2 1.4 1.3 0 2-.6 2-1.3 0-.8-.6-1.1-2.3-1.5-2-.5-3.4-1.2-3.4-3 0-1.4 1.1-2.4 2.7-2.7V6.8h2v1.1c1.5.3 2.5 1.4 2.6 2.7h-2c-.1-.7-.7-1.2-1.7-1.2-1.1 0-1.7.5-1.7 1.2s.6 1 2.3 1.4c2 .5 3.4 1.3 3.4 3.1 0 1.5-1.2 2.5-2.9 2.8z"/></svg>
          <span><strong>Fees &amp; bulk billing</strong>Know the cost before you book</span>
        </a>
      </li>
    </ul>
  </div>
</div>`,
  stages: (x, ctx) => `
<!-- ============ LIFE STAGES (horizontal rail) ============ -->
<section class="stages" aria-labelledby="stages-title">
  <div class="wrap stages__head">
    <h2 id="stages-title" class="h2">${t(x.title)}</h2>
    <div>
      <p class="lead">${t(x.lead)}</p>
      <div class="rail-ctrl">
        <button class="rail-btn" type="button" data-rail-prev="stages" aria-label="Previous life stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
        <button class="rail-btn" type="button" data-rail-next="stages" aria-label="Next life stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
        <span class="rail-progress" aria-hidden="true"><span data-rail-bar="stages"></span></span>
      </div>
    </div>
  </div>
  <ol class="rail" data-rail="stages" tabindex="0" aria-label="Care across the stages of life">
${x.items.map((x) => `    <li class="stage">
      ${pic(x.image)}
      <div class="stage__body"><h3>${t(x.title)}</h3><p>${t(x.text)}</p></div>
    </li>
`).join('')}  </ol>
</section>`,
  tbm: (x, ctx) => `
<!-- ============ TOTAL BODY MAPPING ============ -->
<section class="tbm" id="mapping" aria-labelledby="tbm-title">
  <div class="wrap tbm__grid">
    <div class="tbm__collage">
      <figure class="tbm__main reveal-img">
        ${pic(x.images[0])}
      </figure>
      <figure class="tbm__sat tbm__sat--lens reveal-img">
        ${pic(x.images[1])}
      </figure>
      <figure class="tbm__sat tbm__sat--device reveal-img">
        ${pic(x.images[2])}
      </figure>
      <div class="tbm__chip">
        <span class="ring ring--new" aria-hidden="true"></span>
        <span><strong>New spot detected</strong><br>Flagged for your GP to review</span>
      </div>
      <button class="tbm__play" type="button" data-lightbox-open data-video-id="${vid(ctx.video)}" aria-haspopup="dialog">
        <span class="tbm__play-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
        <span>${t(ctx.videoLabel)}</span>
      </button>
    </div>
    <div class="tbm__copy">
      <p class="tbm__intro">${t(x.intro)}</p>
      <h2 id="tbm-title" class="h2 h2--light">${t(x.title)}</h2>
      <p class="lead lead--light">${t(x.lead)}</p>
      <ul class="tbm__points">
${x.points.map((x) => `        <li>${t(x)}</li>
`).join('')}      </ul>
      <div class="tbm__actions">
        <a class="btn btn--green" href="/total-body-mapping-victoria-point/">Learn more about TBM</a>
        <a class="textlink textlink--light" href="/skin-checks/">Skin cancer checks</a>
      </div>
    </div>
  </div>
</section>`,
  services: (x, ctx) => `
<!-- ============ SERVICES EXPLORER ============ -->
<section class="svc" id="services" aria-labelledby="svc-title">
  <div class="svc__bg" aria-hidden="true">
${x.items.map((x, i) => `    <img src="${x.image.src}" alt=""${i === 0 ? ' class="is-active"' : ''} data-svc-bg="${x.key}" loading="lazy">
`).join('')}  </div>
  <div class="wrap svc__wrap">
    <div class="svc__panel">
      <h2 id="svc-title" class="h2">${t(x.title)}</h2>
      <p class="svc__lead">${t(x.lead)}</p>
      <div class="svc__list" role="tablist" aria-label="Choose a service" aria-orientation="vertical">
${x.items.map((x, i) => `        <button role="tab" id="st-${x.key}" aria-controls="sp-${x.key}" aria-selected="${i === 0}"${i === 0 ? ' class="is-active"' : ' tabindex="-1"'} data-svc="${x.key}">${t(x.name)}</button>
`).join('')}      </div>
      <a class="textlink" href="/our-services/">See all services</a>
    </div>

    <div class="svc__cards">
${x.items.map((x, i) => `      <article class="svc__card${i === 0 ? ' is-active' : ''}" role="tabpanel" id="sp-${x.key}" aria-labelledby="st-${x.key}"${i === 0 ? '' : ' hidden'}>
        ${pic(x.image)}
        <div class="svc__text"><h3>${t(x.name)}</h3><p>${t(x.text)}</p><a class="textlink" href="${a(x.href)}">${t(x.linkLabel)}</a></div>
      </article>
`).join('')}    </div>
  </div>
</section>`,
  about: (x, ctx) => `
<!-- ============ ABOUT + 15 MINUTES ============ -->
<section class="about" aria-labelledby="about-title">
  <div class="wrap about__grid">
    <figure class="about__img reveal-img">${pic(x.images[0])}</figure>
    <figure class="about__img2 reveal-img">${pic(x.images[1])}</figure>
    <div class="about__card">
      <h2 id="about-title" class="h2">${t(x.title)}</h2>
      ${paras(x.body, '\n      ')}
      <a class="btn btn--plum" href="/about-us/">Read More About Us</a>
    </div>
    <div class="minutes" data-minutes>
      <svg class="minutes__dial" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" class="minutes__track"/>
        <circle cx="60" cy="60" r="52" class="minutes__arc" pathLength="60"/>
        <g class="minutes__ticks"></g>
        <line x1="60" y1="60" x2="60" y2="16" class="minutes__hand"/>
        <circle cx="60" cy="60" r="4" class="minutes__pin"/>
      </svg>
      <div>
        <h3>${t(x.minutesTitle)}</h3>
        ${paras(x.minutesText, '\n        ')}
      </div>
    </div>
  </div>
</section>`,
  local: (x, ctx) => `
<!-- ============ COMMUNITIES (full bleed) ============ -->
<section class="local" aria-labelledby="local-title">
  <div class="local__bg" aria-hidden="true"><img src="${x.background.src}" alt="" data-parallax loading="lazy"></div>
  <div class="wrap local__inner">
    <div class="local__copy">
      <h2 id="local-title" class="h2 h2--light local__title">${t(x.title)}</h2>
      ${paras(x.intro, '\n      ')}
      <ul class="suburb-chips">
        <li><a href="/thornlands-doctors/">Thornlands</a></li>
        <li><a href="/cleveland-doctors/">Cleveland</a></li>
        <li><a href="/redland-bay-doctors/">Redland Bay</a></li>
        <li><a href="/sheldon-doctors/">Sheldon</a></li>
        <li><a href="/capalaba-doctors/">Capalaba</a></li>
        <li><a href="/alexandra-hills-doctors/">Alexandra Hills</a></li>
        <li><a href="/wellington-point-doctors/">Wellington Point</a></li>
      </ul>
    </div>
    <figure class="local__sat">
      ${pic(x.image)}
      <figcaption>
        <strong>${t(x.captionTitle)}</strong>
        <span class="suburbs">${t(x.captionText)}</span>
      </figcaption>
    </figure>
  </div>
</section>`,
  visit: (x, ctx) => `
<!-- ============ FIRST VISIT (sticky steps) ============ -->
<section class="process" aria-labelledby="process-title">
  <div class="wrap process__grid">
    <div class="process__head">
      <h2 id="process-title" class="h2">${t(x.title)}</h2>
      <p>${t(x.lead)}</p>
      <div class="process__media" aria-hidden="true">
${x.steps.map((x, i) => `        <img src="${x.image.src}" alt=""${i === 0 ? ' class="is-active"' : ''} data-step-img="${i + 1}">
`).join('')}      </div>
      <a class="btn btn--green" href="${S.HOTDOC}" target="_blank" rel="noopener">Book your first appointment</a>
    </div>

    <ol class="steps">
${x.steps.map((x, i) => `      <li class="step" data-step="${i + 1}">
        <span class="step__n">${i + 1}</span>
        <div>
          <h3>${t(x.title)}</h3>
          <p>${t(x.text)}</p>
          ${pic(x.image, 'step__img')}
        </div>
      </li>
`).join('')}    </ol>
  </div>
</section>`,
  values: (x, ctx) => `
<!-- ============ MISSION / VISION / VALUES (expanding panels) ============ -->
<section class="mvv" aria-labelledby="mvv-title">
  <div class="wrap">
    <h2 id="mvv-title" class="h2 mvv__title">${t(x.title)}</h2>
    <div class="mvv__panels" data-mvv>
${x.panels.map((x, i) => `      <article class="mvv__panel${i === 0 ? ' is-open' : ''}">
        <img src="${x.image.src}" alt="" loading="lazy">
        <button class="mvv__head" type="button" aria-expanded="${i === 0}" aria-controls="mvv-${i + 1}"><h3>${t(x.title)}</h3></button>
        <div class="mvv__body" id="mvv-${i + 1}"><p>${t(x.text)}</p></div>
      </article>
`).join('')}    </div>
  </div>
</section>`,
  doctors: (x, ctx) => `
<!-- ============ DOCTORS ============ -->
<section class="doctors" id="doctors" aria-labelledby="doctors-title">
  <div class="wrap">
    <div class="principal" data-principal>
      <figure class="principal__photo"><img src="${principal().img}" alt="${principal().name}" width="400" height="400" loading="lazy"></figure>
      <figure class="principal__team reveal-img">${pic(x.teamImage)}</figure>
      <div class="principal__card">
        <h2 id="doctors-title" class="h2">${t(x.title)}</h2>
        <p class="lead">${t(x.lead)}</p>
        <h3><a href="${principal().href}">${t(principal().name)}</a> <span>${t(x.principalRole)}</span></h3>
        <p>${t(x.principalText)}</p>
      </div>
    </div>

    <ul class="team" data-rail="team" aria-label="Sunstate doctors">
      ${(S.DOCTORS.slice(1)).map((d, loopIndex) => `<li class="mate"><a class="mate__link" href="/our-team/${v(d.slug)}/"><img src="${v(d.img)}" alt="" width="600" height="600" loading="lazy"><div><h3>${v(d.name)}</h3><p>${v(d.interest)}</p><p class="mate__days">${v(d.days)}</p></div></a></li>
      `).join('')}
      <li class="mate mate--more">
        <a href="/our-team/">
          <svg class="mate__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>See all doctors</span>
          <small>Qualifications, interests and the days each doctor consults</small>
        </a>
      </li>
    </ul>
    <div class="rail-ctrl team-ctrl">
      <button class="rail-btn" type="button" data-rail-prev="team" aria-label="Previous doctors"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
      <button class="rail-btn" type="button" data-rail-next="team" aria-label="More doctors"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
      <span class="rail-progress" aria-hidden="true"><span data-rail-bar="team"></span></span>
    </div>
    <p class="training">${t(x.training)}</p>
  </div>
</section>`,
  fees: (x, ctx) => `
<!-- ============ FEES SUMMARY ============ -->
<section class="fees" id="fees" aria-labelledby="fees-title">
  <div class="wrap fees__grid">
    <figure class="fees__img">${pic(x.image)}</figure>
    <div class="fees__card">
      <h2 id="fees-title" class="h2">${t(x.title)}</h2>
      <p class="fees__intro">${t(x.intro)}</p>
      <div class="fees__cols">
        <div class="glance">
          <h3>Fees at a glance</h3>
          <dl>
${x.glance.map((x) => `            <div><dt>${t(x.title)}</dt><dd><b>${t(x.price)}</b><span>${t(x.detail)}</span></dd></div>
`).join('')}          </dl>
        </div>
        <div class="bb">
          <h3>Who is bulk billed?</h3>
          <ul class="ticks">
${x.bulkBilled.map((x) => `            <li>${t(x)}</li>
`).join('')}          </ul>
        </div>
      </div>
      <div class="fees__foot">
        <a class="btn btn--plum" href="/fees/">See all fees and Medicare rebates</a>
        <p>${t(x.note)}</p>
      </div>
    </div>
  </div>
</section>`,
  news: (x, ctx) => `
<!-- ============ NEWS ============ -->
<section class="news" id="news" aria-labelledby="news-title">
  <div class="wrap">
    <div class="news__head">
      <h2 id="news-title" class="h2">${t(x.title)}</h2>
      <a class="textlink" href="/news/">All news</a>
    </div>
    <div class="news__grid" data-rail="news">
${ctx.news.map((x, i) => i === 0 ? `      <article class="story story--lead">
        <a href="${x.path}">
          <img src="${x.image}" alt="" loading="lazy">
          <div class="story__body">
            <time datetime="${x.iso}">${x.label}</time>
            <h3>${t(x.title)}</h3>
            <p>${t(x.excerpt)}</p>
          </div>
        </a>
      </article>
` : `      <article class="story">
        <a href="${x.path}">
          <img src="${x.image}" alt="" loading="lazy">
          <div class="story__body"><time datetime="${x.iso}">${x.label}</time><h3>${t(x.title)}</h3></div>
        </a>
      </article>
`).join('')}    </div>
    <div class="rail-ctrl news-ctrl">
      <button class="rail-btn" type="button" data-rail-prev="news" aria-label="Previous news story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
      <button class="rail-btn" type="button" data-rail-next="news" aria-label="Next news story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
      <span class="rail-progress" aria-hidden="true"><span data-rail-bar="news"></span></span>
    </div>
    <a class="fb-band" href="${a(S.FACEBOOK)}" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>
      <span>Follow us on Facebook for updates and announcements</span>
    </a>
  </div>
</section>`,
  faq: (x, ctx) => `
<!-- ============ FAQ ============ -->
<section class="faq" id="faqs" aria-labelledby="faq-title">
  <div class="wrap faq__grid">
    <div class="faq__list">
      <h2 id="faq-title" class="h2">${t(x.title)}</h2>
${x.items.map((x, i) => `      <details${x.anchor ? ` id="${x.anchor}"` : ''}${i === 0 ? ' open' : ''}>
        <summary>${t(x.question)}</summary>
        ${paras(x.answer, '\n        ')}
      </details>
`).join('')}      <a class="textlink" href="/faqs/">See More</a>
    </div>
    <div class="faq__media" aria-hidden="true">
      <img class="faq__img faq__img--a" src="${x.images[0].src}" alt="" loading="lazy">
      <img class="faq__img faq__img--b" src="${x.images[1].src}" alt="" loading="lazy">
    </div>
  </div>
</section>`,
  final: (x, ctx) => `
<!-- ============ VISIT (full bleed + map) ============ -->
<section class="final" aria-labelledby="final-title">
  <div class="final__bg" aria-hidden="true"><img src="${x.image.src}" alt="" data-parallax loading="lazy"></div>
  <div class="wrap final__inner">
    <div class="final__card">
      <h2 id="final-title" class="h2">${t(x.title)}</h2>
      <div class="final__actions">
        <a class="btn btn--green btn--lg" href="${S.HOTDOC}" target="_blank" rel="noopener">Make an online booking</a>
        <a class="btn btn--ghost btn--lg" href="${S.TEL}">Call ${S.PHONE}</a>
      </div>
      <div class="final__info">
        <div>
          <h3>Consulting hours</h3>
          <table class="hours" data-hours>${v(hoursRows())}</table>
          <p class="small">${v(S.HOURS_NOTE)}</p>
        </div>
        <div>
          <h3>Location</h3>
          <p>${addressLines()}</p>
          <p class="small">After Hours: <a href="tel:${v(S.AFTER_HOURS.replaceAll(" ", ""))}">${v(S.AFTER_HOURS)}</a><br>Fax: ${v(S.FAX)}</p>
          <a class="textlink" href="https://maps.google.com/?cid=17006677294030981847" target="_blank" rel="noopener">Get directions</a>
        </div>
      </div>
    </div>
    <figure class="final__map">
      <iframe title="Map showing Sunstate Family Practice at 127 Link Road, Victoria Point" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1768.0!2d153.2947133!3d-27.5854425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b91661470a43153%3A0xec03dae4c86b0ad7!2sSunstate%20Family%20Practice%20-%20Skin%20Cancer%20Clinic%20Victoria%20Point!5e0!3m2!1sen!2sau!4v1795000000000!5m2!1sen!2sau" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </figure>
  </div>
</section>`,
  contact: (x, ctx) => `
<!-- ============ CONTACT ============ -->
<section class="contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact__grid">
    <div class="contact__intro">
      <h2 id="contact-title" class="h2 h2--light">${t(x.title)}</h2>
      <p>${t(x.intro)}</p>
      <ul class="contact__details">
        <li><span>Phone</span><a href="${S.TEL}">${S.PHONE}</a></li>
        <li><span>Email</span><a href="mailto:${v(S.EMAIL)}">${v(S.EMAIL)}</a></li>
        <li><span>Visit</span>${t(visitAddress())}</li>
      </ul>
      <p class="contact__urgent">${t(x.note)}</p>
    </div>

    <form class="contact__form" data-contact-form data-endpoint="" novalidate>
      <div class="field-row">
        <div class="field">
          <label for="cf-first">First name</label>
          <input id="cf-first" name="first_name" type="text" autocomplete="given-name" required>
          <p class="field__error" id="cf-first-err">Enter your first name.</p>
        </div>
        <div class="field">
          <label for="cf-last">Last name</label>
          <input id="cf-last" name="last_name" type="text" autocomplete="family-name" required>
          <p class="field__error" id="cf-last-err">Enter your last name.</p>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" autocomplete="email" required>
          <p class="field__error" id="cf-email-err">Enter an email address like name@example.com.</p>
        </div>
        <div class="field">
          <label for="cf-phone">Phone</label>
          <input id="cf-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required>
          <p class="field__error" id="cf-phone-err">Enter a phone number we can call you on.</p>
        </div>
      </div>
      <div class="field">
        <label for="cf-message">Message</label>
        <textarea id="cf-message" name="message" rows="5" required></textarea>
        <p class="field__error" id="cf-message-err">Enter your question or message.</p>
      </div>
      <div class="field">
        <label for="cf-source">How did you hear about us?</label>
        <select id="cf-source" name="heard_about_us" required>
          <option value="" selected disabled>Choose one</option>
          <option>Search Engines (Google, Bing, Yahoo)</option>
          <option>Social media (Facebook, Instagram, TikTok)</option>
          <option>From a friend or family member</option>
          <option>From another doctor</option>
          <option>Newsletter</option>
          <option>Text message</option>
          <option>Influencer</option>
          <option>Radio (incl. podcasts)</option>
          <option>AI chats (ChatGPT, Gemini, Perplexity)</option>
          <option>Other</option>
        </select>
        <p class="field__error" id="cf-source-err">Choose how you heard about us.</p>
      </div>
      <input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="contact__privacy">By sending this form you agree to us using your details to respond to your enquiry, in line with our <a href="/clinic-privacy-policy/">privacy policy</a>.</p>
      <button class="btn btn--green btn--lg contact__submit" type="submit">Send message</button>
      <div class="contact__status" role="status" aria-live="polite" data-form-status></div>
    </form>
  </div>
</section>`,
}

export const feesMain = (fees) => `

<!-- ============ PAGE HERO ============ -->
<section class="phero phero--right" aria-labelledby="fp-title">
  <div class="phero__bg" aria-hidden="true"><img src="/assets/img/hero-fees.webp" alt=""></div>
  <div class="wrap phero__inner">
    <div class="phero__copy">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Fees</span></nav>
      <p class="hero__welcome"><span class="pulse-dot" aria-hidden="true"></span>Children 12 and under bulk billed on weekdays</p>
      <h1 id="fp-title" class="phero__title">Fees &amp; Medicare Rebates at Sunstate Family Practice</h1>
      <div class="phero__lead"><p>We are a private billing family practice with longer standard appointments. This page sets out what our skin checks, Total Body Mapping and GP consultations cost, the indicative Medicare rebate, and what you can expect to pay out of pocket.</p></div>
      <div class="hero__actions">
        <a class="btn btn--green btn--lg" href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Book online</a>
        <a class="btn btn--glass btn--lg" href="tel:+61732077744">Call (07) 3207 7744</a>
      </div>
    </div>
  </div>
</section>

<!-- ============ AT A GLANCE ============ -->
<section class="fp-glance" aria-labelledby="glance-title">
  <div class="wrap">
    <h2 id="glance-title" class="sr-only">Fees at a glance</h2>
    <ul class="fp-glance__cards">${(fees.glance || []).map((g, loopIndex) => `
      <li>
        <h3>${jinjaE(g.title)}</h3>
        <p class="fp-price">${jinjaE(g.price)}<a class="fp-ast" href="#skin" aria-label="See the full fee table">*</a></p>
        <p>${jinjaE(g.detail)}</p>
      </li>`).join('')}
    </ul>
    <p class="fp-glance__note">*Indicative fees. See the <a href="#skin">full fee table</a>; additional fees may apply if your consultation runs longer.</p>
    <div class="fp-bb" aria-labelledby="bb-title">
      <div class="fp-bb__head">
        <h2 id="bb-title">Bulk billed at Sunstate</h2>
        <p>These consultations are bulk billed, so there’s no out-of-pocket cost for the consultation.</p>
        <a class="fp-bb__more" href="#bulk">See everything we bulk bill</a>
      </div>
      <ul class="fp-bb__list">${(fees.bulkHighlights || []).map((b, loopIndex) => `
        <li>${v(bb_icons[loopIndex % 4])}<strong>${jinjaE(b.title)}</strong><span>${jinjaE(b.detail)}</span></li>`).join('')}
      </ul>
    </div>
    <nav class="fp-jump" aria-label="On this page">
      <a href="#skin">Skin checks</a>
      <a href="#tbm">Total Body Mapping</a>
      <a href="#gp">GP consultations</a>
      <a href="#telehealth">Telehealth</a>
      <a href="#bulk">Bulk billing</a>
      <a href="#payment">Payment &amp; cancellations</a>
      <a href="#fees-faq">FAQs</a>
    </nav>
  </div>
</section>

<!-- ============ SKIN CHECK FEES ============ -->
<section class="fp-section" id="skin" aria-labelledby="skin-title">
  <div class="wrap fp-split">
    <div class="fp-split__copy">
      <h2 id="skin-title" class="h2">Skin Cancer Detection Consultation Fees</h2>
      <p>Queensland has some of the highest rates of skin cancer in the world, and our GPs perform thousands of skin checks every year. The fee depends on how many spots need checking and how long your appointment takes.</p>
      <div class="table-wrap">
        <table class="fee-table">
          <thead><tr><th scope="col">Appointment</th><th scope="col">Fee</th><th scope="col">Medicare rebate*</th><th scope="col">Out-of-pocket</th></tr></thead>
          <tbody>${v(rows(fees.skinRows))}
          </tbody>
        </table>
      </div>
      ${(fees.skinNotes || []).map((n, loopIndex) => `<p class="fees__fund">${jinjaE(n)}</p>
      `).join('')}      <p class="fp-cta">Due for a skin check? <a href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Book online</a> and choose a skin check or Total Body Mapping appointment, or call (07) 3207 7744. <a href="/skin-checks/">Learn more about skin checks</a>.</p>
    </div>
    <figure class="fp-split__img"><img src="/assets/img/skin-check-exam.webp" alt="A Sunstate GP examining a patient’s shoulder with a dermatoscope" width="2000" height="1493" loading="lazy"></figure>
  </div>
</section>

<!-- ============ TBM ============ -->
<section class="fp-tbm" id="tbm" aria-labelledby="tbm-fees-title">
  <div class="wrap fp-tbm__grid">
    <div class="fp-tbm__media">
      <figure class="fp-tbm__img"><img src="/assets/img/video-body-imaging.webp" alt="A patient having total body photographs taken with the FotoFinder ATBM master" width="1280" height="720" loading="lazy"></figure>
      <figure class="fp-tbm__sat"><img src="/assets/img/dermoscopy-mole.webp" alt="" width="900" height="900" loading="lazy"></figure>
    </div>
    <div class="fp-tbm__card">
      <h2 id="tbm-fees-title" class="h2">Total Body Mapping (Mole Mapping) Fees</h2>
      <p>Total Body Mapping, also called mole mapping or total body photography, is booked alongside a Full Skin Check. The Total Body Mapping component is <strong>${jinjaE(fees.tbmFee)}</strong>, on top of the skin check fee. The Medicare rebate applies to the skin check consultation only.</p>
      <ul class="ticks">
        <li>A clear photographic baseline of your skin</li>
        <li>Monitoring notes from your GP linked to your images</li>
        <li>A plan for what to watch and when to come back</li>
        <li>Images stored securely with your medical record</li>
      </ul>
      <p class="fp-note">TBM may suit you if you have many moles or freckles, fair skin, a history of sunburn, or a personal or family history of melanoma. <a href="/total-body-mapping-victoria-point/">Learn more about Total Body Mapping</a>.</p>
    </div>
  </div>
</section>

<!-- ============ GP + TELEHEALTH ============ -->
<section class="fp-section fp-section--mist" id="gp" aria-labelledby="gp-title">
  <div class="wrap">
    <div class="fp-head">
      <h2 id="gp-title" class="h2">GP Consultation Fees</h2>
      <p>Our standard appointments are 15 minutes, longer than many practices. Consultation fees are based on the length of your appointment.</p>
    </div>
    <div class="fp-tables">
      <div class="fp-tablecard">
        <h3>Consultations, Monday–Friday 8am–5pm</h3>
        <div class="table-wrap">
          <table class="fee-table fee-table--compact">
            <thead><tr><th scope="col">Consultation</th><th scope="col">Fee</th><th scope="col">Medicare rebate*</th><th scope="col">Out-of-pocket</th></tr></thead>
            <tbody>${v(rows(fees.gpRows))}
            </tbody>
          </table>
        </div>
      </div>
      <div class="fp-tablecard" id="telehealth">
        <h3>Telehealth (phone) consultations</h3>
        <div class="table-wrap">
          <table class="fee-table fee-table--compact">
            <thead><tr><th scope="col">Consultation</th><th scope="col">Fee</th><th scope="col">Medicare rebate*</th><th scope="col">Out-of-pocket</th></tr></thead>
            <tbody>${v(rows(fees.telehealthRows))}
            </tbody>
          </table>
        </div>
        <p class="fp-note">${jinjaE(fees.telehealthNote)}</p>
        <figure class="fp-tablecard__img"><img src="/assets/img/svc-mental.webp" alt="" width="1289" height="1600" loading="lazy"></figure>
      </div>
    </div>
  </div>
</section>

<!-- ============ BULK BILLING (full bleed) ============ -->
<section class="fp-bulk" id="bulk" aria-labelledby="bulk-title">
  <div class="fp-bulk__bg" aria-hidden="true"><img src="/assets/img/life-older.webp" alt="" data-parallax loading="lazy"></div>
  <div class="wrap">
    <div class="fp-bulk__card">
      <h2 id="bulk-title" class="h2">Who Is Bulk Billed?</h2>
      <p>Sunstate Family Practice is a private billing practice, with bulk billing for the following:</p>
      <ul class="ticks">
        ${(fees.bulkBilled || []).map((b, loopIndex) => `<li>${jinjaE(b)}</li>
        `).join('')}</ul>
    </div>
  </div>
</section>

<!-- ============ PAYMENT ============ -->
<section class="fp-section" id="payment" aria-labelledby="payment-title">
  <div class="wrap">
    <h2 id="payment-title" class="h2">Payment &amp; Cancellations</h2>
    <div class="fp-pay">${(fees.payment || []).map((c, loopIndex) => `
      <article>
        ${v(pay_icons[loopIndex % 3])}
        <h3>${jinjaE(c.title)}</h3>
        <p>${jinjaE(c.text)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

<!-- ============ FAQ ============ -->
<section class="faq" id="fees-faq" aria-labelledby="faq-title">
  <div class="wrap faq__grid">
    <div class="faq__list">
      <h2 id="faq-title" class="h2">Fees FAQs</h2>
      ${(fees.faqs || []).map((q, loopIndex) => `<details${(loopIndex === 0) ? ` open` : ''}>
        <summary>${jinjaE(q.question)}</summary>
        <p>${jinjaE(q.answer)}</p>
      </details>
      `).join('')}
    </div>
    <aside class="fp-info">
      <h2>Important information</h2>
      <ul>
        ${(fees.importantInfo || []).map((n, loopIndex) => `<li>${jinjaE(n)}</li>
        `).join('')}</ul>
    </aside>
  </div>
</section>

<!-- ============ BOOK ============ -->
<section class="final" aria-labelledby="final-title">
  <div class="final__bg" aria-hidden="true"><img src="/assets/img/family-beach.webp" alt="" data-parallax loading="lazy"></div>
  <div class="wrap final__inner final__inner--solo">
    <div class="final__card">
      <h2 id="final-title" class="h2">Book your appointment</h2>
      <p>Book online or call (07) 3207 7744.</p>
      <div class="final__actions">
        <a class="btn btn--green btn--lg" href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Book online</a>
        <a class="btn btn--ghost btn--lg" href="tel:+61732077744">Call (07) 3207 7744</a>
      </div>
      <p class="small">Sunstate Family Practice &amp; Skin Cancer Clinic, 127 Link Road, Victoria Point QLD 4165.</p>
    </div>
  </div>
</section>
`
