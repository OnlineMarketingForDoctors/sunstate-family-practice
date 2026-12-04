// The hand-built homepage and Fees page bodies (converted from the original templates).
import {S, hoursRows} from './render.js'
import {jinjaE, v} from './util.js'

const bb_icons = ["<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm-1 7h2a3 3 0 0 1 3 3v3h-2v7h-4v-7H8v-3a3 3 0 0 1 3-3z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 2h6v2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3V2zm1 2v2h4V4h-4zm-.6 9.6L8 15l3 3 5-5-1.4-1.4-3.6 3.6-1.6-1.6z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 21l-1.5-1.3C5.4 15.1 2 12.1 2 8.4 2 5.4 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.4 22 8.4c0 3.7-3.4 6.7-8.5 11.3L12 21zm-1-12v2H9v2h2v2h2v-2h2v-2h-2V9h-2z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 1l3 6 6.5.9-4.7 4.6 1.1 6.5L12 16l-5.9 3 1.1-6.5L2.5 7.9 9 7z\"/></svg>"]
const pay_icons = ["<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z\"/></svg>", "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 1L3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4zm-2 16l-4-4 1.4-1.4 2.6 2.6 6.6-6.6L18 9l-8 8z\"/></svg>"]

/** Fee table rows. */
const rows = (list) =>
  (list || []).map((r) => `
            <tr><th scope="row">${jinjaE(r.name)}${r.detail ? `<span class="fee-sub">${jinjaE(r.detail)}</span>` : ''}</th><td data-label="Fee">${jinjaE(r.fee)}</td><td data-label="Medicare rebate*">${jinjaE(r.rebate)}</td><td data-label="Out-of-pocket">${jinjaE(r.gap)}</td></tr>`).join('') + '\n'

/** The principal doctor, Dr Ganter, from the doctor data. */
const principal = () => S.DOCTORS.find((d) => d.slug === 'dr-andrew-ganter-2') || S.DOCTORS[0]

export const homeMain = () => `

<!-- ============ HERO ============ -->
<section class="hero" aria-labelledby="hero-title">
  <video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="assets/img/video-poster.webp" data-hero-video
         data-src-desktop="/assets/video/hero.mp4" aria-hidden="true"></video>
  <div class="hero__shade" aria-hidden="true"></div>
  <div class="hero__inner">
    <div class="hero__copy">
      <p class="hero__welcome"><span class="pulse-dot" aria-hidden="true"></span>New Patients Welcome</p>
      <h1 id="hero-title" class="hero__title">Welcome to Sunstate Family Practice &amp; Skin Cancer Clinic, Victoria Point Doctors</h1>
      <div class="hero__inline" data-inline-video data-video-id="MJl57qPpsfQ">
        <video muted loop playsinline preload="none" poster="assets/img/video-poster.webp" data-src="/assets/video/hero-mobile.mp4" aria-hidden="true"></video>
        <button class="hero__inline-sound" type="button" aria-label="Watch the video with sound">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>Watch with sound
        </button>
      </div>
      <p class="hero__sub">Our friendly doctors offer a traditional style of family care, with longer standard appointments and a proactive patient-centred approach that leads to far better health outcomes. Experience the difference.</p>
      <div class="hero__actions">
        <a class="btn btn--green btn--lg" href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Book online</a>
        <a class="btn btn--glass btn--lg" href="tel:+61732077744">Call (07) 3207 7744</a>
      </div>
    </div>
  </div>
  <button class="hero__play" type="button" data-lightbox-open data-video-id="MJl57qPpsfQ" aria-haspopup="dialog">
    <span class="hero__play-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
    <span class="hero__play-label">Watch Total Body Mapping at Sunstate</span>
  </button>
</section>

<!-- ============ QUICK BAR (overlaps hero) ============ -->
<div class="quick">
  <div class="wrap">
    <ul class="quick__bar">
      <li>
        <a href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm-2 8h14v10H5V10zm2 2v2h2v-2H7zm4 0v2h2v-2h-2z"/></svg>
          <span><strong>Make an online booking</strong>Choose your doctor and time</span>
        </a>
      </li>
      <li>
        <a href="tel:+61732077744">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z"/></svg>
          <span><strong>${v(S.PHONE)}</strong>After hours: ${v(S.AFTER_HOURS)}</span>
        </a>
      </li>
      <li>
        <a href="https://maps.google.com/?cid=17006677294030981847" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>
          <span><strong>127 Link Road, Victoria Point, QLD 4165</strong>Get directions</span>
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
</div>

<!-- ============ LIFE STAGES (horizontal rail) ============ -->
<section class="stages" aria-labelledby="stages-title">
  <div class="wrap stages__head">
    <h2 id="stages-title" class="h2">A family doctor for every stage of life</h2>
    <div>
      <p class="lead">Many of our families have three and four generations in our care. We see general practice as one continuing consultation, from pregnancy and newborns, through school and adolescence, to parenthood, healthy ageing and later life.</p>
      <div class="rail-ctrl">
        <button class="rail-btn" type="button" data-rail-prev="stages" aria-label="Previous life stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
        <button class="rail-btn" type="button" data-rail-next="stages" aria-label="Next life stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
        <span class="rail-progress" aria-hidden="true"><span data-rail-bar="stages"></span></span>
      </div>
    </div>
  </div>
  <ol class="rail" data-rail="stages" tabindex="0" aria-label="Care across the stages of life">
    <li class="stage">
      <img src="/assets/img/life-pregnancy.webp" alt="A pregnant woman having her blood pressure checked by a GP" width="1195" height="1600" loading="lazy">
      <div class="stage__body"><h3>Pregnancy</h3><p>Antenatal care and Mater shared care, with support from your first appointment.</p></div>
    </li>
    <li class="stage">
      <img src="/assets/img/life-baby.webp" alt="A GP playing with a baby on her mother’s lap during a check-up" width="1195" height="1600" loading="lazy">
      <div class="stage__body"><h3>Babies and toddlers</h3><p>Immunisations and bulk billed developmental checks as your child grows.</p></div>
    </li>
    <li class="stage">
      <img src="/assets/img/life-child.webp" alt="A school girl high-fiving a nurse after having her knee dressed" width="1195" height="1600" loading="lazy">
      <div class="stage__body"><h3>School years</h3><p>Coughs, cuts and sport injuries, with children 12 and under bulk billed on weekdays.</p></div>
    </li>
    <li class="stage">
      <img src="/assets/img/life-teen.webp" alt="A teenage boy talking with a GP" width="1195" height="1600" loading="lazy">
      <div class="stage__body"><h3>Teens and young adults</h3><p>A confidential place to talk about health, mood and the changes of growing up.</p></div>
    </li>
    <li class="stage">
      <img src="/assets/img/life-midlife.webp" alt="A man in his fifties reviewing health check results with his GP" width="1195" height="1600" loading="lazy">
      <div class="stage__body"><h3>Midlife</h3><p>Health assessments, skin checks and catching changes in your 40s and 50s early.</p></div>
    </li>
    <li class="stage">
      <img src="/assets/img/life-older.webp" alt="An older couple holding hands across the desk from their family GP" width="1195" height="1600" loading="lazy">
      <div class="stage__body"><h3>Later life</h3><p>Care plans, medication reviews and support to stay independent for longer.</p></div>
    </li>
  </ol>
</section>

<!-- ============ TOTAL BODY MAPPING ============ -->
<section class="tbm" id="mapping" aria-labelledby="tbm-title">
  <div class="wrap tbm__grid">
    <div class="tbm__collage">
      <figure class="tbm__main reveal-img">
        <img src="/assets/img/video-body-imaging.webp" alt="A patient standing in front of the FotoFinder ATBM master at Sunstate while his full-body images appear on screen" width="1280" height="720" loading="lazy">
      </figure>
      <figure class="tbm__sat tbm__sat--lens reveal-img">
        <img src="/assets/img/dermoscopy-mole.webp" alt="A dermoscopic close-up of a mole" width="900" height="900" loading="lazy">
      </figure>
      <figure class="tbm__sat tbm__sat--device reveal-img">
        <img src="/assets/img/video-mosaic-view.webp" alt="The mosaic view showing every mole from a total body scan side by side" width="1280" height="720" loading="lazy">
      </figure>
      <div class="tbm__chip">
        <span class="ring ring--new" aria-hidden="true"></span>
        <span><strong>New spot detected</strong><br>Flagged for your GP to review</span>
      </div>
      <button class="tbm__play" type="button" data-lightbox-open data-video-id="MJl57qPpsfQ" aria-haspopup="dialog">
        <span class="tbm__play-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
        <span>Watch Total Body Mapping at Sunstate</span>
      </button>
    </div>
    <div class="tbm__copy">
      <p class="tbm__intro">Introducing our new service</p>
      <h2 id="tbm-title" class="h2 h2--light">Mole Mapping &amp; Advanced Total Body Photography</h2>
      <p class="lead lead--light">Track your skin’s story with precision. If you have fair skin, a history of sunburns, or many moles, Total Body Mapping creates a consistent baseline so your GP can spot changes over time.</p>
      <ul class="tbm__points">
        <li>Head-to-toe imaging with the FotoFinder ATBM master</li>
        <li>New and changed spots flagged at every follow-up</li>
        <li>Biopsies and excisions in our on-site procedure room</li>
      </ul>
      <div class="tbm__actions">
        <a class="btn btn--green" href="/total-body-mapping-victoria-point/">Learn more about TBM</a>
        <a class="textlink textlink--light" href="/skin-checks/">Skin cancer checks</a>
      </div>
    </div>
  </div>
</section>

<!-- ============ SERVICES EXPLORER ============ -->
<section class="svc" id="services" aria-labelledby="svc-title">
  <div class="svc__bg" aria-hidden="true">
    <img src="/assets/img/woman-sun-hat.webp" alt="" class="is-active" data-svc-bg="skin" loading="lazy">
    <img src="/assets/img/svc-travel.webp" alt="" data-svc-bg="travel" loading="lazy">
    <img src="/assets/img/svc-ear.webp" alt="" data-svc-bg="ear" loading="lazy">
    <img src="/assets/img/svc-preventive.webp" alt="" data-svc-bg="prev" loading="lazy">
    <img src="/assets/img/svc-iron.webp" alt="" data-svc-bg="iron" loading="lazy">
    <img src="/assets/img/svc-chronic.webp" alt="" data-svc-bg="chronic" loading="lazy">
    <img src="/assets/img/svc-immunisation.webp" alt="" data-svc-bg="imm" loading="lazy">
    <img src="/assets/img/svc-children.webp" alt="" data-svc-bg="kids" loading="lazy">
    <img src="/assets/img/svc-womens.webp" alt="" data-svc-bg="women" loading="lazy">
    <img src="/assets/img/svc-mental.webp" alt="" data-svc-bg="mind" loading="lazy">
    <img src="/assets/img/video-dermatoscope.webp" alt="" data-svc-bg="proc" loading="lazy">
  </div>
  <div class="wrap svc__wrap">
    <div class="svc__panel">
      <h2 id="svc-title" class="h2">Our services</h2>
      <p class="svc__lead">Everyday medical issues for all ages, long-term care and skin cancer medicine under one roof.</p>
      <div class="svc__list" role="tablist" aria-label="Choose a service" aria-orientation="vertical">
        <button role="tab" id="st-skin" aria-controls="sp-skin" aria-selected="true" class="is-active" data-svc="skin">Skin Checks</button>
        <button role="tab" id="st-travel" aria-controls="sp-travel" aria-selected="false" tabindex="-1" data-svc="travel">Travel Medicine</button>
        <button role="tab" id="st-ear" aria-controls="sp-ear" aria-selected="false" tabindex="-1" data-svc="ear">Ear Micro Suction</button>
        <button role="tab" id="st-prev" aria-controls="sp-prev" aria-selected="false" tabindex="-1" data-svc="prev">Preventive Health</button>
        <button role="tab" id="st-iron" aria-controls="sp-iron" aria-selected="false" tabindex="-1" data-svc="iron">Iron Infusions</button>
        <button role="tab" id="st-chronic" aria-controls="sp-chronic" aria-selected="false" tabindex="-1" data-svc="chronic">Chronic Disease Management</button>
        <button role="tab" id="st-imm" aria-controls="sp-imm" aria-selected="false" tabindex="-1" data-svc="imm">Immunisations</button>
        <button role="tab" id="st-kids" aria-controls="sp-kids" aria-selected="false" tabindex="-1" data-svc="kids">Children’s health</button>
        <button role="tab" id="st-women" aria-controls="sp-women" aria-selected="false" tabindex="-1" data-svc="women">Women’s health</button>
        <button role="tab" id="st-mind" aria-controls="sp-mind" aria-selected="false" tabindex="-1" data-svc="mind">Mental health</button>
        <button role="tab" id="st-proc" aria-controls="sp-proc" aria-selected="false" tabindex="-1" data-svc="proc">Minor procedures</button>
      </div>
      <a class="textlink" href="/our-services/">See all services</a>
    </div>

    <div class="svc__cards">
      <article class="svc__card is-active" role="tabpanel" id="sp-skin" aria-labelledby="st-skin">
        <img src="/assets/img/woman-sun-hat.webp" alt="A smiling woman in a sun hat on a Redlands beach" width="1000" height="1250" loading="lazy">
        <div class="svc__text"><h3>Skin Checks</h3><p>Yearly skin checks are essential as Queensland has one of the highest skin cancer rates in the world.</p><a class="textlink" href="/skin-checks/">About skin checks</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-travel" aria-labelledby="st-travel" hidden>
        <img src="/assets/img/svc-travel.webp" alt="A passport, vaccination booklet, hat and first aid kit laid out for a trip" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Travel Medicine</h3><p>Travel is exciting, but it’s important to protect yourself and your family from contracting disease and infection.</p><a class="textlink" href="/travel-medicine/">About travel medicine</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-ear" aria-labelledby="st-ear" hidden>
        <img src="/assets/img/svc-ear.webp" alt="A GP using a microscope headset to clear a patient’s ear canal" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Ear Micro Suction</h3><p>Microscopic ear suction is the safest way to remove a buildup of wax or other objects from your ear canal.</p><a class="textlink" href="/ear-micro-suction/">About ear micro suction</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-prev" aria-labelledby="st-prev" hidden>
        <img src="/assets/img/svc-preventive.webp" alt="A woman walking her golden retriever along the Victoria Point foreshore" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Preventive Health</h3><p>Sunstate Family Practice staff adopt a proactive, collaborative, patient-centred approach to health care.</p><a class="textlink" href="/preventive-health/">About preventive health</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-iron" aria-labelledby="st-iron" hidden>
        <img src="/assets/img/svc-iron.webp" alt="A woman reading in a recliner during an iron infusion while a nurse checks the drip" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Iron Infusions</h3><p>We have doctors who are experienced in performing Iron Infusions at our practice. Make an appointment to learn more.</p><a class="textlink" href="/iron-infusions/">About iron infusions</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-chronic" aria-labelledby="st-chronic" hidden>
        <img src="/assets/img/svc-chronic.webp" alt="A practice nurse going through a care plan with an older man" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Chronic Disease Management</h3><p>Bulk billed Chronic Condition Management Plans and health assessments, coordinated by our nurses with your GP, allied health professionals and specialists.</p><a class="textlink" href="/chronic-disease-management/">About chronic disease management</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-imm" aria-labelledby="st-imm" hidden>
        <img src="/assets/img/svc-immunisation.webp" alt="A young boy on his dad’s lap getting a sticker after his vaccination" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Immunisations</h3><p>Childhood, adult and travel vaccines. Our immunisation clinics are bulk billed.</p><a class="textlink" href="/our-services/">About immunisations</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-kids" aria-labelledby="st-kids" hidden>
        <img src="/assets/img/svc-children.webp" alt="A GP listening to a giggling toddler’s chest with a stethoscope" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Children’s health</h3><p>Bulk billed developmental checks when immunisations are due, and GPs with a special interest in paediatrics.</p><a class="textlink" href="/our-services/">About children’s health</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-women" aria-labelledby="st-women" hidden>
        <img src="/assets/img/svc-womens.webp" alt="A woman in her fifties talking with a female GP" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Women’s health</h3><p>Contraception, pregnancy, menopause and preventive care with our female GPs.</p><a class="textlink" href="/our-services/">About women’s health</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-mind" aria-labelledby="st-mind" hidden>
        <img src="/assets/img/svc-mental.webp" alt="A young man in conversation with a GP who is listening closely" width="1289" height="1600" loading="lazy">
        <div class="svc__text"><h3>Mental health</h3><p>Mental health treatment and care plans, with Medicare rebateable referrals to psychologists and mental health services.</p><a class="textlink" href="/our-services/">About mental health care</a></div>
      </article>
      <article class="svc__card" role="tabpanel" id="sp-proc" aria-labelledby="st-proc" hidden>
        <img src="/assets/img/video-dermatoscope.webp" alt="A Sunstate GP examining a patient’s shoulder with a dermatoscope" width="1280" height="720" loading="lazy">
        <div class="svc__text"><h3>Minor procedures</h3><p>Biopsies and excisions to diagnose and treat skin cancer, plus suturing and dressings for injuries.</p><a class="textlink" href="/our-services/">About procedures</a></div>
      </article>
    </div>
  </div>
</section>

<!-- ============ ABOUT + 15 MINUTES ============ -->
<section class="about" aria-labelledby="about-title">
  <div class="wrap about__grid">
    <figure class="about__img reveal-img"><img src="/assets/img/reception.webp" alt="A bright, renovated family practice reception with a timber desk and plants" width="1600" height="893" loading="lazy"></figure>
    <figure class="about__img2 reveal-img"><img src="/assets/img/visit-nurse.webp" alt="A practice nurse taking a patient’s blood pressure" width="1600" height="1195" loading="lazy"></figure>
    <div class="about__card">
      <h2 id="about-title" class="h2">About Sunstate Family Practice</h2>
      <p>At Sunstate Family Practice, we offer a traditional style of family care, with longer standard appointments and a proactive patient-centred approach that leads to far better health outcomes. Working from our well-equipped Victoria Point surgery, our highly trained doctors share our passion for long term preventative health care. Learn more about our <a href="/faqs/#bulkbill">billing policy</a>.</p>
      <p>Dr Andrew and Helen Ganter opened the practice in 2009. In November 2024 we moved into a renovated building with more consulting rooms and treatment areas.</p>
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
        <h3>Long Standard Appointments</h3>
        <p>We allow 15 minutes for standard appointments. Make an appointment by calling <a href="tel:+61732077744">(07) 3207 7744</a> or <a href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Book Online</a>.</p>
      </div>
    </div>
  </div>
</section>

<!-- ============ COMMUNITIES (full bleed) ============ -->
<section class="local" aria-labelledby="local-title">
  <div class="local__bg" aria-hidden="true"><img src="/assets/img/coochiemudlo-aerial.webp" alt="" data-parallax loading="lazy"></div>
  <div class="wrap local__inner">
    <div class="local__copy">
      <h2 id="local-title" class="h2 h2--light local__title">Your Redlands family practice</h2>
      <p>We provide medical services to <a href="https://en.wikipedia.org/wiki/Victoria_Point,_Queensland" target="_blank" rel="noopener">Victoria Point</a>, and <a href="https://en.wikipedia.org/wiki/Redland_City" target="_blank" rel="noopener">surrounding communities</a>, including:</p>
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
      <img src="/assets/img/jetty-victoria-point.webp" alt="Sunrise over the Victoria Point jetty and Moreton Bay" width="1400" height="781" loading="lazy">
      <figcaption>
        <strong>From the mainland to the bay islands</strong>
        <span class="suburbs">Patients also join us from Mount Cotton, Ormiston, Birkdale, Cornubia, Carbrook, and Coochiemudlo, Macleay, Karragarra, Lamb and Russell Islands.</span>
      </figcaption>
    </figure>
  </div>
</section>

<!-- ============ FIRST VISIT (sticky steps) ============ -->
<section class="process" aria-labelledby="process-title">
  <div class="wrap process__grid">
    <div class="process__head">
      <h2 id="process-title" class="h2">Your first visit, step by step</h2>
      <p>New to Sunstate? Here is what to expect, from booking to your follow-up.</p>
      <div class="process__media" aria-hidden="true">
        <img src="/assets/img/reception.webp" alt="" class="is-active" data-step-img="1">
        <img src="/assets/img/hands.webp" alt="" data-step-img="2">
        <img src="/assets/img/visit-nurse.webp" alt="" data-step-img="3">
        <img src="/assets/img/patient-consult.webp" alt="" data-step-img="4">
        <img src="/assets/img/visit-frontdesk.webp" alt="" data-step-img="5">
      </div>
      <a class="btn btn--green" href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Book your first appointment</a>
    </div>

    <ol class="steps">
      <li class="step" data-step="1">
        <span class="step__n">1</span>
        <div>
          <h3>Book online or call</h3>
          <p>Book with HotDoc at any time, or call our reception team on (07) 3207 7744.</p>
          <img class="step__img" src="/assets/img/reception.webp" alt="The practice reception" width="1600" height="893" loading="lazy">
        </div>
      </li>
      <li class="step" data-step="2">
        <span class="step__n">2</span>
        <div>
          <h3>Fill in your new patient forms</h3>
          <p>HotDoc sends you any forms you need before your visit. If you prefer, you can complete them in person when you arrive.</p>
          <img class="step__img" src="/assets/img/hands.webp" alt="A doctor holding an older patient’s hands" width="1600" height="1195" loading="lazy">
        </div>
      </li>
      <li class="step" data-step="3">
        <span class="step__n">3</span>
        <div>
          <h3>Meet our nurse</h3>
          <p>Most new patients see a nurse first. They check your forms, record your baseline observations and allergies, and tell you about all our services.</p>
          <img class="step__img" src="/assets/img/visit-nurse.webp" alt="A nurse taking a new patient’s blood pressure" width="1600" height="1195" loading="lazy">
        </div>
      </li>
      <li class="step" data-step="4">
        <span class="step__n">4</span>
        <div>
          <h3>See your doctor</h3>
          <p>Your GP has time to listen, examine and explain. You decide together on any tests, treatment or follow-up appointments.</p>
          <img class="step__img" src="/assets/img/patient-consult.webp" alt="A patient chatting with her doctor" width="1000" height="1339" loading="lazy">
        </div>
      </li>
      <li class="step" data-step="5">
        <span class="step__n">5</span>
        <div>
          <h3>Book ahead and claim on the spot</h3>
          <p>Reception helps you book your next appointment and processes your Medicare claim on the spot, so if you pay by debit card your rebate is paid back the same day.</p>
          <img class="step__img" src="/assets/img/visit-frontdesk.webp" alt="A receptionist booking a patient’s next appointment" width="1600" height="1195" loading="lazy">
        </div>
      </li>
    </ol>
  </div>
</section>

<!-- ============ MISSION / VISION / VALUES (expanding panels) ============ -->
<section class="mvv" aria-labelledby="mvv-title">
  <div class="wrap">
    <h2 id="mvv-title" class="h2 mvv__title">Caring professionally, since 2009</h2>
    <div class="mvv__panels" data-mvv>
      <article class="mvv__panel is-open">
        <img src="/assets/img/hands.webp" alt="" loading="lazy">
        <button class="mvv__head" type="button" aria-expanded="true" aria-controls="mvv-1"><h3>Our Mission</h3></button>
        <div class="mvv__body" id="mvv-1"><p>Our mission is to provide the highest standard of patient care whilst incorporating a holistic approach toward diagnosis and management of illness. We are committed to promoting health, wellbeing and disease prevention to all patients. We do not discriminate in the provision of excellent care, and we aim to treat all patients with dignity and respect.</p></div>
      </article>
      <article class="mvv__panel">
        <img src="/assets/img/family-generations.webp" alt="" loading="lazy">
        <button class="mvv__head" type="button" aria-expanded="false" aria-controls="mvv-2"><h3>Our Vision</h3></button>
        <div class="mvv__body" id="mvv-2"><p>Our vision is to provide comprehensive and continuing, safe, high-quality, patient-centred health care, in a respectful, ethical and caring environment to Victoria Point and surrounding areas. We have longer standard appointments to enable us to provide the best possible care to our patients.</p></div>
      </article>
      <article class="mvv__panel">
        <img src="/assets/img/team.webp" alt="" loading="lazy">
        <button class="mvv__head" type="button" aria-expanded="false" aria-controls="mvv-3"><h3>Our Values</h3></button>
        <div class="mvv__body" id="mvv-3"><p>Our values centre around building and maintaining a patient focused culture and reputation as an “Employer of Choice” nurturing a team of highly motivated health care professionals focused on delivering exceptional patient service in all areas, working in a collaborative and supportive environment which is continually evolving. We are focused on improving patient outcomes by applying Collaborative methodology (PDSA model) to target gaps in care.</p></div>
      </article>
    </div>
  </div>
</section>

<!-- ============ DOCTORS ============ -->
<section class="doctors" id="doctors" aria-labelledby="doctors-title">
  <div class="wrap">
    <div class="principal" data-principal>
      <figure class="principal__photo"><img src="${principal().img}" alt="${principal().name}" width="400" height="400" loading="lazy"></figure>
      <figure class="principal__team reveal-img"><img src="/assets/img/team.webp" alt="A group of GPs and nurses talking together in a staff room" width="1600" height="893" loading="lazy"></figure>
      <div class="principal__card">
        <h2 id="doctors-title" class="h2">Our Doctors</h2>
        <p class="lead">Our friendly and professional team of doctors are here to help the Victoria Point community.</p>
        <h3><a href="/our-team/dr-andrew-ganter-2/">Dr Andrew Ganter</a> <span>MBBS, FRACGP. Principal Doctor</span></h3>
        <p>After graduating from the University of Queensland in 1993, Dr Ganter ran his own practice in his home town of Gladstone for 10 years before establishing Sunstate in 2009. He has a special interest in children’s health and skin cancer, and has mentored the next generation of GPs as a registrar supervisor for 25 years. Many of the doctors he trained have returned to work at Sunstate.</p>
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
    <p class="training">Sunstate is a GP training practice. Supporting young doctors in the art of general practice has been part of who we are since day one.</p>
  </div>
</section>

<!-- ============ FEES SUMMARY ============ -->
<section class="fees" id="fees" aria-labelledby="fees-title">
  <div class="wrap fees__grid">
    <figure class="fees__img"><img src="/assets/img/svc-children.webp" alt="A GP listening to a toddler’s chest while she sits on her mother’s lap" width="1289" height="1600" loading="lazy"></figure>
    <div class="fees__card">
      <h2 id="fees-title" class="h2">Fees, explained before you book</h2>
      <p class="fees__intro">We are a private billing family practice with longer standard appointments, and bulk billing for the patients and services below.</p>
      <div class="fees__cols">
        <div class="glance">
          <h3>Fees at a glance</h3>
          <dl>
            <div><dt>Full skin check</dt><dd><b>$109–$170</b><span>$63.95–$82.90 out of pocket after Medicare</span></dd></div>
            <div><dt>Full skin check + Total Body Mapping</dt><dd><b>$219–$280</b><span>$173.95–$192.90 out of pocket</span></dd></div>
          </dl>
        </div>
        <div class="bb">
          <h3>Who is bulk billed?</h3>
          <ul class="ticks">
            <li>Children 12 years and under, for standard GP consultations between 8am and 5pm Monday–Friday</li>
            <li>Health assessments</li>
            <li>Chronic Condition Management Plans</li>
            <li>DVA Gold Card holders</li>
            <li>Home medication reviews</li>
            <li>Childhood and adult immunisations</li>
          </ul>
        </div>
      </div>
      <div class="fees__foot">
        <a class="btn btn--plum" href="/fees/">See all fees and Medicare rebates</a>
        <p>Medicare rebates are processed on the spot. Fees are a guide only.</p>
      </div>
    </div>
  </div>
</section>

<!-- ============ NEWS ============ -->
<section class="news" id="news" aria-labelledby="news-title">
  <div class="wrap">
    <div class="news__head">
      <h2 id="news-title" class="h2">Clinic News</h2>
      <a class="textlink" href="/news/">All news</a>
    </div>
    <div class="news__grid" data-rail="news">
      <article class="story story--lead">
        <a href="/what-happens-when-your-gp-finds-a-suspicious-spot/">
          <img src="/assets/img/dermatoscope-arm.webp" alt="" loading="lazy">
          <div class="story__body">
            <time datetime="2026-09-04">September 4, 2026</time>
            <h3>What Happens When Your GP Finds a Suspicious Spot?</h3>
            <p>Your GP pauses at one spot during your skin check and takes a closer look. What happens from there? Spots don’t automatically need to be removed.</p>
          </div>
        </a>
      </article>
      <article class="story">
        <a href="/skin-checks-and-total-body-mapping-do-you-need-both/">
          <img src="/assets/img/video-body-imaging.webp" alt="" loading="lazy">
          <div class="story__body"><time datetime="2026-07-21">July 21, 2026</time><h3>Skin Checks and Total Body Mapping: Do You Need Both?</h3></div>
        </a>
      </article>
      <article class="story">
        <a href="/common-health-changes-many-people-notice-in-their-40s/">
          <img src="/assets/img/news-40s.webp" alt="" loading="lazy">
          <div class="story__body"><time datetime="2026-06-16">June 16, 2026</time><h3>Common Health Changes Many People Notice in Their 40s</h3></div>
        </a>
      </article>
      <article class="story">
        <a href="/cancer-awareness-and-early-detection-whats-changed-and-what-to-watch/">
          <img src="/assets/img/news-cancer.webp" alt="" loading="lazy">
          <div class="story__body"><time datetime="2026-05-08">May 8, 2026</time><h3>Cancer Awareness and Early Detection: What’s Changed and What to Watch</h3></div>
        </a>
      </article>
      <article class="story">
        <a href="/why-vaccines-still-matter-for-you-and-your-family/">
          <img src="/assets/img/svc-immunisation.webp" alt="" loading="lazy">
          <div class="story__body"><time datetime="2026-04-20">April 20, 2026</time><h3>Why vaccines still matter for you and your family</h3></div>
        </a>
      </article>
      <article class="story">
        <a href="/chronic-disease-management-how-your-gp-helps-you-stay-independent/">
          <img src="/assets/img/news-chronic.webp" alt="" loading="lazy">
          <div class="story__body"><time datetime="2026-03-13">March 13, 2026</time><h3>Chronic Disease Management: How Your GP Helps You Stay Independent</h3></div>
        </a>
      </article>
    </div>
    <div class="rail-ctrl news-ctrl">
      <button class="rail-btn" type="button" data-rail-prev="news" aria-label="Previous news story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>
      <button class="rail-btn" type="button" data-rail-next="news" aria-label="Next news story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg></button>
      <span class="rail-progress" aria-hidden="true"><span data-rail-bar="news"></span></span>
    </div>
    <a class="fb-band" href="https://www.facebook.com/SunstateFamilyPractice" target="_blank" rel="noopener">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/></svg>
      <span>Follow us on Facebook for updates and announcements</span>
    </a>
  </div>
</section>

<!-- ============ FAQ ============ -->
<section class="faq" id="faqs" aria-labelledby="faq-title">
  <div class="wrap faq__grid">
    <div class="faq__list">
      <h2 id="faq-title" class="h2">Frequently Asked Questions</h2>
      <details id="bulkbill" open>
        <summary>Do you bulk bill?</summary>
        <p>Sunstate Family Practice is a private billing practice. Children 12 years and under are bulk billed for standard GP consultations between 8am and 5pm Monday to Friday, excluding telehealth. DVA Gold Card holders are bulk billed, as are health assessments, Chronic Condition Management Plans, home medication reviews and immunisations. <a href="/fees/">See our fees</a>.</p>
      </details>
      <details id="femaledoctors">
        <summary>Do you have female doctors?</summary>
        <p>Yes. Many of our GPs are women, including doctors with interests in women’s health, antenatal care and children’s health. You can choose your doctor when you book online.</p>
      </details>
      <details>
        <summary>Are you taking new patients?</summary>
        <p>Yes, new patients are welcome. Book online with HotDoc or call us on (07) 3207 7744. HotDoc will send you any forms to complete before your first visit.</p>
      </details>
      <details>
        <summary>How long is a standard appointment?</summary>
        <p>We allow 15 minutes for standard appointments. If you have several things to discuss, book a longer appointment so your doctor can give each one the time it needs.</p>
      </details>
      <details>
        <summary>Do I need a referral for a skin check?</summary>
        <p>No. You don’t need a referral to see a GP for a skin check. Book online and choose a skin check or Total Body Mapping appointment, or call reception.</p>
      </details>
      <details>
        <summary>Can I get my Medicare rebate on the day?</summary>
        <p>Yes. If you pay with a debit card at your appointment, reception can process your Medicare claim on the spot, so your rebate is paid back the same day.</p>
      </details>
      <details>
        <summary>Who do I call after hours?</summary>
        <p>For after-hours care, call ${v(S.AFTER_HOURS)}. In an emergency, call 000.</p>
      </details>
      <a class="textlink" href="/faqs/">See More</a>
    </div>
    <div class="faq__media" aria-hidden="true">
      <img class="faq__img faq__img--a" src="/assets/img/life-older.webp" alt="" loading="lazy">
      <img class="faq__img faq__img--b" src="/assets/img/svc-immunisation.webp" alt="" loading="lazy">
    </div>
  </div>
</section>

<!-- ============ VISIT (full bleed + map) ============ -->
<section class="final" aria-labelledby="final-title">
  <div class="final__bg" aria-hidden="true"><img src="/assets/img/family-beach.webp" alt="" data-parallax loading="lazy"></div>
  <div class="wrap final__inner">
    <div class="final__card">
      <h2 id="final-title" class="h2">Sunstate Family Practice &amp; Skin Cancer Clinic</h2>
      <div class="final__actions">
        <a class="btn btn--green btn--lg" href="https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors" target="_blank" rel="noopener">Make an online booking</a>
        <a class="btn btn--ghost btn--lg" href="tel:+61732077744">Call (07) 3207 7744</a>
      </div>
      <div class="final__info">
        <div>
          <h3>Consulting hours</h3>
          <table class="hours" data-hours>${v(hoursRows())}</table>
          <p class="small">${v(S.HOURS_NOTE)}</p>
        </div>
        <div>
          <h3>Location</h3>
          <p>127 Link Road<br>Victoria Point, QLD 4165</p>
          <p class="small">After Hours: <a href="tel:${v(S.AFTER_HOURS.replaceAll(" ", ""))}">${v(S.AFTER_HOURS)}</a><br>Fax: ${v(S.FAX)}</p>
          <a class="textlink" href="https://maps.google.com/?cid=17006677294030981847" target="_blank" rel="noopener">Get directions</a>
        </div>
      </div>
    </div>
    <figure class="final__map">
      <iframe title="Map showing Sunstate Family Practice at 127 Link Road, Victoria Point" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1768.0!2d153.2947133!3d-27.5854425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b91661470a43153%3A0xec03dae4c86b0ad7!2sSunstate%20Family%20Practice%20-%20Skin%20Cancer%20Clinic%20Victoria%20Point!5e0!3m2!1sen!2sau!4v1795000000000!5m2!1sen!2sau" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </figure>
  </div>
</section>

<!-- ============ CONTACT ============ -->
<section class="contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact__grid">
    <div class="contact__intro">
      <h2 id="contact-title" class="h2 h2--light">Have a question? Send us a message</h2>
      <p>Not ready to book, or just want to ask something first? Our reception team will get back to you during opening hours.</p>
      <ul class="contact__details">
        <li><span>Phone</span><a href="tel:+61732077744">(07) 3207 7744</a></li>
        <li><span>Email</span><a href="mailto:${v(S.EMAIL)}">${v(S.EMAIL)}</a></li>
        <li><span>Visit</span>127 Link Road, Victoria Point QLD 4165</li>
      </ul>
      <p class="contact__urgent">This form is for general enquiries only. Please don’t include detailed medical information. For medical advice, book an appointment. In an emergency, call 000.</p>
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
</section>
`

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
