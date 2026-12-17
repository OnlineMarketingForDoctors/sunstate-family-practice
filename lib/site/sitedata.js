// Site data: contact details, navigation, doctors, services, suburbs and news topics.
// Sanity replaces the settings and doctors at build time when SANITY_READ_TOKEN is set (see sanity.js).

const BASE = {
  "HOTDOC": "https://www.hotdoc.com.au/medical-centres/victoria-point-QLD-4165/sunstate-family-practice/doctors",
  "PHONE": "(07) 3207 7744",
  "TEL": "tel:+61732077744",
  "AFTER_HOURS": "134 100",
  "EMAIL": "reception@sunstatefamilypractice.com.au",
  "FAX": "(07) 3207 7755",
  "ADDRESS": "127 Link Road, Victoria Point, QLD 4165",
  "FACEBOOK": "https://www.facebook.com/SunstateFamilyPractice",
  "YOUTUBE": "https://www.youtube.com/@SunstateFamilyPracticeandSkinC",
  "INSTAGRAM": "",
  "HOURS": [
    [
      "Mon to Thurs",
      "7.30am to 6.30pm"
    ],
    [
      "Fri",
      "7.30am to 5pm"
    ],
    [
      "Saturday",
      "8am to 1pm"
    ],
    [
      "Sundays",
      "Opening soon"
    ]
  ],
  "HOURS_NOTE": "All by Appointment. Some days, we will close earlier, depending on last patient, to support the well being of our staff.",
  "LIVE": "https://www.sunstatefamilypractice.com.au",
  "NAV": [
    {
      "label": "Services",
      "href": "/our-services/",
      "children": [
        {
          "label": "Skin Cancer Checks",
          "href": "/skin-checks/",
          "children": [
            {
              "label": "Melanoma Checks",
              "href": "/melanoma-checks-victoria-point/"
            },
            {
              "label": "Basal Cell Carcinoma",
              "href": "/basal-cell-carcinoma/"
            }
          ]
        },
        {
          "label": "Total Body Mapping",
          "href": "/total-body-mapping-victoria-point/"
        },
        {
          "label": "Ear Micro Suction",
          "href": "/ear-micro-suction/"
        },
        {
          "label": "Iron Infusions",
          "href": "/iron-infusions/"
        },
        {
          "label": "Preventive Health",
          "href": "/preventive-health/"
        },
        {
          "label": "Travel Medicine",
          "href": "/travel-medicine/"
        },
        {
          "label": "Chronic Disease Management",
          "href": "/chronic-disease-management/"
        },
        {
          "label": "All services",
          "href": "/our-services/"
        }
      ]
    },
    {
      "label": "Doctors",
      "href": "/our-team/"
    },
    {
      "label": "About",
      "href": "/about-us/",
      "children": [
        {
          "label": "About Us",
          "href": "/about-us/"
        },
        {
          "label": "Patient Feedback",
          "href": "/patient-feedback-survey/"
        },
        {
          "label": "Careers",
          "href": "/careers/"
        },
        {
          "label": "FAQs",
          "href": "/faqs/"
        }
      ]
    },
    {
      "label": "Fees",
      "href": "/fees/"
    },
    {
      "label": "News",
      "href": "/news/"
    },
    {
      "label": "Contact Us",
      "href": "/contact-us/"
    }
  ],
  "DOCTORS": [
    {
      "slug": "dr-randal-johnson",
      "name": "Dr Randal Johnson",
      "photo": "randal-johnson",
      "quals": "BSc, MD, SCHP, FRACGP",
      "interest": "Skin cancer screening and treatment, including flaps and grafts",
      "days": "Monday, Tuesday, Thursday and Friday",
      "new": "Skin checks and Total Body Mapping only"
    },
    {
      "slug": "dr-tegan-stein",
      "name": "Dr Tegan Stein",
      "photo": "tegan-stein",
      "quals": "BSc, MBBS, FRACGP",
      "interest": "Women’s health, children, adolescents, and skin cancer screening and treatment",
      "days": "Tuesday and Thursday",
      "new": "Yes"
    },
    {
      "slug": "dr-ben-ierna",
      "name": "Dr Ben Ierna",
      "photo": "ben-ierna",
      "quals": "BAppSc, MBBS, FRACGP",
      "interest": "Men’s health, chronic diseases, and skin cancer screening and treatment",
      "days": "Monday, and Wednesday to Friday",
      "new": "Yes"
    },
    {
      "slug": "dr-harriet-ruffin",
      "name": "Dr Harriet Ruffin",
      "photo": "harriet-ruffin",
      "quals": "MD, BSc (Hons)",
      "interest": "Children and women’s health",
      "days": "Tuesday, Wednesday and Thursday",
      "new": "Yes"
    },
    {
      "slug": "dr-hannah-witenden",
      "name": "Dr Hannah Witenden",
      "photo": "hannah-witenden",
      "quals": "",
      "role": "GP Registrar",
      "interest": "All areas of general practice",
      "days": "Monday, Tuesday, Thursday and Friday",
      "new": "Yes"
    },
    {
      "slug": "dr-makayla-hamilton",
      "name": "Dr Makayla Hamilton",
      "photo": "makayla-hamilton",
      "quals": "",
      "role": "GP Registrar",
      "interest": "All areas of general practice",
      "days": "Monday, Tuesday, Thursday and Friday",
      "new": "Yes"
    },
    {
      "slug": "dr-willard-jones",
      "name": "Dr James Willard-Jones",
      "photo": "james-willard-jones",
      "quals": "BBiomedSc, MBBS",
      "interest": "Children, adolescents, and men’s and women’s health",
      "days": "Tuesday to Friday",
      "new": "Not at the moment"
    },
    {
      "slug": "dr-lisa-scupham",
      "name": "Dr Lisa Scupham",
      "photo": "lisa-scupham",
      "quals": "BPharm, MBBS (Hons, Qld), GradDipSurgAnat, MS, FRACGP",
      "interest": "Skin cancer screening and treatment, including flaps and grafts",
      "days": "Monday, Thursday and Friday",
      "new": "Skin checks and Total Body Mapping only"
    },
    {
      "slug": "dr-chau-vu-2",
      "name": "Dr Chau Vu",
      "photo": "chau-vu",
      "quals": "BSc, MBBS, FRACGP",
      "interest": "Men’s health, chronic diseases, and skin cancer screening and treatment",
      "days": "Monday to Friday",
      "new": "Yes"
    },
    {
      "slug": "dr-eugenia-haller",
      "name": "Dr Eugenia Haller",
      "photo": "eugenia-haller",
      "quals": "MD, FRACGP",
      "interest": "Women’s health, children, chronic diseases, and skin cancer screening and treatment",
      "days": "Monday to Friday",
      "new": "Not at the moment"
    },
    {
      "slug": "dr-andrew-ganter-2",
      "name": "Dr Andrew Ganter",
      "photo": "andrew-ganter",
      "quals": "MBBS, FRACGP",
      "role": "Principal Doctor",
      "interest": "Skin cancer screening and treatment, children and adolescents",
      "days": "Monday, Tuesday and Wednesday",
      "new": "Skin checks and Total Body Mapping only"
    },
    {
      "slug": "dr-jenny-buteri",
      "name": "Dr Jenny Buteri",
      "photo": "jenny-buteri",
      "quals": "BBiomedSc, MD, FRACGP",
      "interest": "Women’s health and children",
      "note": "Currently on maternity leave",
      "days": "On maternity leave, returning April/May 2027",
      "new": "Yes, on her return"
    }
  ],
  "SERVICES": [
    {
      "name": "Skin Cancer Checks",
      "href": "/skin-checks/",
      "img": "/assets/img/woman-sun-hat.webp",
      "summary": "Yearly skin checks are essential as Queensland has one of the highest skin cancer rates in the world."
    },
    {
      "name": "Total Body Mapping",
      "href": "/total-body-mapping-victoria-point/",
      "img": "/assets/img/video-body-imaging.webp",
      "summary": "Mole mapping and advanced total body photography that tracks your skin over time."
    },
    {
      "name": "Melanoma Checks",
      "href": "/melanoma-checks-victoria-point/",
      "img": "/assets/img/melanoma-check.webp",
      "summary": "GP checks of new or changing moles with a dermatoscope, and on-site biopsy where needed. No referral needed."
    },
    {
      "name": "Basal Cell Carcinoma",
      "href": "/basal-cell-carcinoma/",
      "img": "/assets/img/bcc-chest.webp",
      "summary": "Checks, biopsy and removal of basal cell carcinoma, Australia’s most common skin cancer. No referral needed."
    },
    {
      "name": "Ear Micro Suction",
      "href": "/ear-micro-suction/",
      "img": "/assets/img/svc-ear.webp",
      "summary": "Microscopic ear suction is the safest way to remove a buildup of wax or other objects from your ear canal."
    },
    {
      "name": "Iron Infusions",
      "href": "/iron-infusions/",
      "img": "/assets/img/svc-iron.webp",
      "summary": "We have doctors who are experienced in performing Iron Infusions at our practice."
    },
    {
      "name": "Preventive Health",
      "href": "/preventive-health/",
      "img": "/assets/img/svc-preventive.webp",
      "summary": "A proactive, collaborative, patient-centred approach to health care."
    },
    {
      "name": "Travel Medicine",
      "href": "/travel-medicine/",
      "img": "/assets/img/svc-travel.webp",
      "summary": "Protect yourself and your family from disease and infection before you travel."
    },
    {
      "name": "Chronic Disease Management",
      "href": "/chronic-disease-management/",
      "img": "/assets/img/svc-chronic.webp",
      "summary": "Care plans and team care coordinated by our nurses with your GP and allied health."
    }
  ],
  "SUBURBS": {
    "thornlands-doctors": {
      "name": "Thornlands",
      "img": "/assets/img/suburb-thornlands.webp"
    },
    "cleveland-doctors": {
      "name": "Cleveland",
      "img": "/assets/img/suburb-cleveland.webp"
    },
    "redland-bay-doctors": {
      "name": "Redland Bay",
      "img": "/assets/img/suburb-redland-bay.webp"
    },
    "capalaba-doctors": {
      "name": "Capalaba",
      "img": "/assets/img/suburb-capalaba.webp"
    },
    "alexandra-hills-doctors": {
      "name": "Alexandra Hills",
      "img": "/assets/img/suburb-alexandra-hills.webp"
    },
    "wellington-point-doctors": {
      "name": "Wellington Point",
      "img": "/assets/img/suburb-wellington-point.webp"
    },
    "sheldon-doctors": {
      "name": "Sheldon",
      "img": "/assets/img/suburb-sheldon.webp"
    }
  },
  "TOPICS": {
    "skin": "Skin health",
    "women": "Women’s health",
    "living": "Healthy living",
    "conditions": "Conditions",
    "clinic": "Clinic news",
    "covid": "COVID-19"
  },
  "POST_TOPIC": {
    "what-is-a-sunstate-skin-check": "skin",
    "a-simple-skin-check-could-save-you-big-time": "skin",
    "skin-changes-with-age-whats-normal-and-what-needs-checking": "skin",
    "what-happens-when-your-gp-finds-a-suspicious-spot": "skin",
    "skin-checks-and-total-body-mapping-do-you-need-both": "skin",
    "skin-cancer-prevention-take-a-skin-cancer-screening-with-us": "skin",
    "cancer-awareness-and-early-detection-whats-changed-and-what-to-watch": "conditions",
    "womens-health-week-2020": "women",
    "ready-to-take-control-of-your-menopause-journey": "women",
    "top-10-reasons-of-pelvic-pain-in-women": "women",
    "beat-anxiety-and-improve-your-sleep": "living",
    "how-to-not-get-food-poisoning-during-christmas": "living",
    "the-essential-holiday-season-guide": "living",
    "5-food-groups-variety-is-the-key": "living",
    "10-healthy-ways-to-boost-your-immune-system": "living",
    "how-food-impacts-heart-health": "living",
    "healthy-bones-action-week-2020-healthy-bones-for-a-better-life": "living",
    "preventive-healthcare-checklist-2021": "living",
    "common-health-changes-many-people-notice-in-their-40s": "living",
    "why-vaccines-still-matter-for-you-and-your-family": "living",
    "why-continuity-of-care-matters-seeing-the-same-gp-over-time": "living",
    "thyroid-health-the-often-overlooked-gland": "conditions",
    "the-month-of-may-for-matters-of-the-heart": "conditions",
    "breathe-better-asthma-action-plan": "conditions",
    "difference-between-coeliac-disease-and-gluten-intolerance-why-diagnosis-is-important": "conditions",
    "feeling-tired-and-you-dont-know-why-it-could-be-iron-deficiency": "conditions",
    "hearing-health-matters-earwax-removal": "conditions",
    "the-dos-and-donts-for-healthy-kidneys": "conditions",
    "kidney-health-how-to-prevent-kidney-stones": "conditions",
    "facts-and-risks-of-bowel-cancer-explained": "conditions",
    "asthma-and-bronchiectasis-are-overlapping-lung-diseases": "conditions",
    "chronic-disease-management-how-your-gp-helps-you-stay-independent": "conditions",
    "welcome-to-sunstate-dr-ben-ierna": "clinic",
    "were-moving": "clinic",
    "welcome-back-to-sunstate-dr-johnson": "clinic",
    "introducing-dr-jenny-buteri": "clinic",
    "sunstate-family-practice-welcomes-dr-eugenia-haller": "clinic",
    "exciting-news": "clinic",
    "new-website-clinic-news": "clinic",
    "introducing-dr-tegan-stein": "clinic",
    "pathology": "clinic",
    "patient-action-plan-covid-19": "covid",
    "corona-virus-update": "covid",
    "coronavirus-outbreak": "covid",
    "coronavirus-latest": "covid",
    "coronavirus-covid-19-isolation-guidance": "covid",
    "coronavirus-covid-19-information-for-international-travellers": "covid",
    "being-a-gp-in-the-current-coronavirus-world-dr-amy-heales": "covid",
    "covid-19-preparedness-and-importance-of-self-isolation": "covid"
  }
}

// the header and footer texts, links and images (Site settings in Sanity replace them); the menu is NAV above
const CHROME = {
  HEADER: {
    logo: {src: '/assets/img/logo.webp', alt: 'Sunstate Family Practice & Skin Cancer Clinic', w: 1900, h: 868},
    homeLabel: 'Sunstate Family Practice and Skin Cancer Clinic, home',
    bookNow: 'Book now', bookOnline: 'Book online', callLabel: 'Call us', callPrefix: 'Call',
  },
  FOOTER: {
    contactTitle: 'Contact',
    afterHoursLabel: 'After Hours:',
    columns: [
      {title: 'Services', links: [
        {label: 'Total Body Mapping', href: '/total-body-mapping-victoria-point/'},
        {label: 'Chronic Disease Management', href: '/chronic-disease-management/'},
        {label: 'Ear Micro Suction', href: '/ear-micro-suction/'},
        {label: 'Skin Cancer Checks', href: '/skin-checks/'},
      ]},
      {title: 'Quick Links', links: [
        {label: 'Website Privacy Policy', href: '/privacy-policy/'},
        {label: 'Clinic Privacy Policy', href: '/clinic-privacy-policy/'},
        {label: 'Practice Fees', href: '/fees/'},
        {label: 'Terms', href: '/terms/'},
        {label: 'Careers', href: '/careers/'},
      ]},
    ],
    suburbsTitle: 'Suburbs We Service',
    disclaimer: '<strong>Medical disclaimer.</strong> The information on this website is general in nature and is not a substitute for individual medical advice. Any surgical or invasive procedure, including biopsy and excision, carries risks. Before proceeding, you may wish to seek a second opinion from an appropriately qualified health practitioner. Some images on this website are illustrative.',
    badge: {src: '/assets/img/agpal.webp', alt: 'Proudly AGPAL accredited: our commitment to your safety and care', w: 694, h: 262},
    copyright: 'Sunstate Family Practice & Skin Cancer Clinic',
    poweredByLabel: 'Powered by',
    poweredByName: 'Online Marketing For Doctors',
    poweredByUrl: 'https://onlinemarketingfordoctors.com/',
    poweredByIcon: {src: '/assets/img/powered-by-icon.webp', alt: 'Online Marketing For Doctors', w: 24, h: 24},
    sitemapLabel: 'Sitemap',
  },
}

// texts repeated across pages (Site settings in Sanity replace them)
const SHARED = {
  MAP: {
    link: 'https://maps.google.com/?cid=17006677294030981847',
    embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1768.0!2d153.2947133!3d-27.5854425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b91661470a43153%3A0xec03dae4c86b0ad7!2sSunstate%20Family%20Practice%20-%20Skin%20Cancer%20Clinic%20Victoria%20Point!5e0!3m2!1sen!2sau!4v1795000000000!5m2!1sen!2sau',
  },
  CTA: {
    heading: 'Book your appointment', text: 'Book online or call our friendly reception team.', image: '/assets/img/family-beach.webp',
    hoursTitle: 'Consulting hours', hoursNote: 'All by Appointment.', locationTitle: 'Location', directionsLabel: 'Get directions',
  },
  QUICK: {
    bookingTitle: 'Make an online booking', bookingText: 'No referral needed', bookingTextHome: 'Choose your doctor and time',
    afterHoursLabel: 'After hours:', directionsText: 'Get directions',
    feesTitle: 'Fees & bulk billing', feesText: 'Know the cost before you book', feesHref: '/fees/',
  },
  FORM: {
    heading: 'Have a question? Send us a message',
    intro: 'Not ready to book, or just want to ask something first? Our reception team will get back to you during opening hours.',
    note: 'This form is for general enquiries only. Please don’t include detailed medical information. For medical advice, book an appointment. In an emergency, call 000.',
    phoneLabel: 'Phone', emailLabel: 'Email', visitLabel: 'Visit',
    // the LeadConnector form (its fields, messages and thank-you redirect are set up in LeadConnector)
    embedId: 'YJCsXOXktbWowbrkM4sH', embedName: 'Contact Form', embedHeight: 628,
  },
}

/** A fresh copy of the site data (the build changes it when content comes from Sanity). */
export function baseSite() {
  const s = structuredClone({...BASE, ...CHROME, ...SHARED})
  for (const d of s.DOCTORS) {
    d.href = `/our-team/${d.slug}/`
    d.img = `/assets/img/doctors/${d.photo}.webp`
  }
  return s
}
