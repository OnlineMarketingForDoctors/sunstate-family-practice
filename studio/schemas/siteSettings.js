import {defineArrayMember, defineField, defineType} from 'sanity'

// Details used across the site, and every text, link and image in the header, menu and footer.
// An empty field keeps the site's default.
const link = (name = 'link', title = 'Link') => defineArrayMember({
  type: 'object', name, title,
  fields: [
    defineField({name: 'label', type: 'string', title: 'Text', validation: (r) => r.required()}),
    defineField({name: 'href', type: 'string', title: 'Link', description: 'A page on this site (e.g. /fees/) or a full web address', validation: (r) => r.required()}),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})
const str = (name, title, group, extra = {}) => defineField({name, title, type: 'string', group, ...extra})

export default defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups: [
    {name: 'clinic', title: 'Clinic details', default: true},
    {name: 'header', title: 'Header'},
    {name: 'menu', title: 'Menu'},
    {name: 'footer', title: 'Footer'},
    {name: 'cta', title: 'Call to action'},
    {name: 'quick', title: 'Quick links bar'},
    {name: 'form', title: 'Contact form'},
  ],
  fields: [
    // clinic details (shown on many pages; the header and footer use some of them too)
    str('phone', 'Phone number', ['clinic', 'header', 'footer'], {description: 'As shown on the site, e.g. (07) 3207 7744', validation: (r) => r.required()}),
    defineField({name: 'bookingUrl', type: 'url', title: 'Online booking (HotDoc) address', group: ['clinic', 'header']}),
    str('afterHours', 'After-hours number', ['clinic', 'footer'], {initialValue: '134 100'}),
    str('fax', 'Fax', 'clinic'),
    str('email', 'Reception email', ['clinic', 'footer']),
    str('address', 'Street address', ['clinic', 'footer']),
    defineField({
      name: 'hours',
      type: 'array',
      title: 'Consulting hours',
      group: 'clinic',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'days', type: 'string', title: 'Days', description: 'e.g. Mon to Thurs'}),
          defineField({name: 'times', type: 'string', title: 'Hours', description: 'e.g. 7.30am to 6.30pm'}),
        ],
        preview: {select: {title: 'days', subtitle: 'times'}},
      })],
    }),
    defineField({name: 'hoursNote', type: 'text', rows: 2, title: 'Note under the hours', group: 'clinic'}),
    defineField({name: 'mapLink', type: 'url', title: 'Google Maps link', description: 'Opened by every “Get directions” link', group: 'clinic'}),
    defineField({name: 'mapEmbed', type: 'url', title: 'Google Maps embed address', description: 'In Google Maps: Share › Embed a map, then copy the address inside src="…"', group: 'clinic'}),

    // header
    defineField({name: 'logo', type: 'photo', title: 'Logo', description: 'Shown in the header and the footer', group: 'header'}),
    str('logoLinkLabel', 'Logo link description for screen readers', 'header'),
    str('bookOnlineLabel', 'Booking button text', 'header', {description: 'Also used for the button in the mobile menu'}),
    str('bookNowLabel', 'Booking button text on small screens', 'header'),
    str('callLabel', 'Line above the phone number', 'header'),
    str('callPrefix', 'Word before the phone number', 'header', {description: 'In the mobile menu, e.g. “Call (07) 3207 7744”'}),

    // menu
    defineField({
      name: 'menu',
      type: 'array',
      title: 'Main menu',
      group: 'menu',
      of: [defineArrayMember({
        type: 'object', name: 'menuItem', title: 'Menu item',
        fields: [
          defineField({name: 'label', type: 'string', title: 'Text', validation: (r) => r.required()}),
          defineField({name: 'href', type: 'string', title: 'Link', description: 'e.g. /our-services/', validation: (r) => r.required()}),
          defineField({name: 'children', type: 'array', title: 'Drop-down links', of: [link('menuLink', 'Link')]}),
        ],
        preview: {select: {title: 'label', subtitle: 'href', children: 'children'}, prepare: ({title, subtitle, children}) => ({title, subtitle: children?.length ? `${subtitle} · ${children.length} drop-down links` : subtitle})},
      })],
    }),

    // footer
    defineField({name: 'facebook', type: 'url', title: 'Facebook', group: 'footer'}),
    defineField({name: 'youtube', type: 'url', title: 'YouTube', group: 'footer'}),
    defineField({name: 'instagram', type: 'url', title: 'Instagram', group: 'footer'}),
    str('footerContactTitle', 'Contact heading', 'footer'),
    str('footerAfterHoursLabel', 'After-hours label', 'footer'),
    defineField({
      name: 'footerColumns',
      type: 'array',
      title: 'Link columns',
      group: 'footer',
      of: [defineArrayMember({
        type: 'object', name: 'footerColumn', title: 'Column',
        fields: [
          defineField({name: 'title', type: 'string', title: 'Heading'}),
          defineField({name: 'links', type: 'array', title: 'Links', of: [link('footerLink', 'Link')]}),
        ],
        preview: {select: {title: 'title', links: 'links'}, prepare: ({title, links}) => ({title, subtitle: `${links?.length || 0} links`})},
      })],
    }),
    str('suburbsTitle', 'Suburbs heading', 'footer', {description: 'The suburbs listed are the suburb pages'}),
    defineField({name: 'disclaimer', type: 'simpleText', title: 'Disclaimer', group: 'footer'}),
    defineField({name: 'badge', type: 'photo', title: 'Accreditation badge', group: 'footer'}),
    str('copyright', 'Copyright line', 'footer', {description: 'After “© ” and the current year'}),
    str('poweredByLabel', '“Powered by” text', 'footer'),
    str('poweredByName', '“Powered by” link text', 'footer'),
    defineField({name: 'poweredByUrl', type: 'url', title: '“Powered by” link', group: 'footer'}),

    // call to action (the closing booking block on news articles, doctor pages, news pages and any page section left empty)
    str('ctaHeading', 'Heading', 'cta', {description: 'Used wherever a “Call to action” section is left empty, and on news and doctor pages'}),
    str('ctaText', 'Text', 'cta'),
    defineField({name: 'ctaImage', type: 'photo', title: 'Background photo', group: 'cta'}),
    str('ctaHoursTitle', 'Hours heading', 'cta'),
    str('ctaHoursNote', 'Note under the hours', 'cta'),
    str('ctaLocationTitle', 'Location heading', 'cta'),
    str('ctaDirectionsLabel', 'Directions link text', 'cta'),

    // quick links bar
    str('quickBookingTitle', 'Booking: heading', 'quick'),
    str('quickBookingText', 'Booking: small line', 'quick'),
    str('quickBookingTextHome', 'Booking: small line on the homepage', 'quick'),
    str('quickAfterHoursLabel', 'Phone: label before the after-hours number', 'quick'),
    str('quickDirectionsText', 'Address: small line', 'quick'),
    str('quickFeesTitle', 'Fees: heading', 'quick'),
    str('quickFeesText', 'Fees: small line', 'quick'),
    str('quickFeesLink', 'Fees: link', 'quick', {description: 'e.g. /fees/'}),

    // contact form (homepage and Contact page)
    str('formHeading', 'Heading', 'form', {description: 'Where the form section is left without a heading'}),
    defineField({name: 'formIntro', type: 'text', rows: 2, title: 'Introduction', group: 'form'}),
    defineField({name: 'formNote', type: 'text', rows: 3, title: 'Note below the details', group: 'form'}),
    str('formPhoneLabel', 'Details: phone label', 'form'),
    str('formEmailLabel', 'Details: email label', 'form'),
    str('formVisitLabel', 'Details: address label', 'form'),
    ...[['First', 'First name'], ['Last', 'Last name'], ['Email', 'Email'], ['Phone', 'Phone'], ['Message', 'Message'], ['Source', '“How did you hear about us?”']].map(([key, title]) =>
      defineField({name: `form${key}`, type: 'object', title: `Field: ${title}`, group: 'form', options: {collapsible: true, collapsed: true}, fields: [
        defineField({name: 'label', type: 'string', title: 'Label'}),
        defineField({name: 'error', type: 'string', title: 'Message when it is missing or wrong'}),
      ]})),
    str('formChoose', 'Choices: placeholder', 'form', {description: 'e.g. Choose one'}),
    defineField({name: 'formSources', type: 'array', title: 'Choices for “How did you hear about us?”', of: [{type: 'string'}], group: 'form'}),
    defineField({name: 'formPrivacy', type: 'simpleText', title: 'Privacy note above the button', group: 'form'}),
    str('formSubmit', 'Button text', 'form'),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
