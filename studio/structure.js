export const SINGLETONS = ['siteSettings', 'homePage', 'feesPage']
// documents the site creates and the editors only change
export const FIXED = ['page']

const single = (S, type, title) => S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title))

const pages = (S, group, title) =>
  S.listItem().title(title).id(`pages-${group}`).child(
    S.documentList().title(title).schemaType('page').filter('_type == "page" && group == $group').params({group}).defaultOrdering([{field: 'title', direction: 'asc'}]),
  )

export const structure = (S) =>
  S.list()
    .title('Website')
    .items([
      single(S, 'siteSettings', 'Site settings'),
      single(S, 'homePage', 'Homepage'),
      single(S, 'feesPage', 'Fees'),
      S.divider(),
      S.documentTypeListItem('doctor').title('Doctors'),
      S.documentTypeListItem('faq').title('FAQs'),
      S.documentTypeListItem('post').title('News articles'),
      S.divider(),
      pages(S, 'service', 'Service pages'),
      pages(S, 'suburb', 'Suburb pages'),
      pages(S, 'other', 'Other pages'),
    ])
