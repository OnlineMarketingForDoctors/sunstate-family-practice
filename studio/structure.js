export const SINGLETONS = ['siteSettings', 'feesPage']

const single = (S, type, title) => S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title))

export const structure = (S) =>
  S.list()
    .title('Website')
    .items([
      single(S, 'siteSettings', 'Site settings'),
      single(S, 'feesPage', 'Fees'),
      S.divider(),
      S.documentTypeListItem('doctor').title('Doctors'),
      S.documentTypeListItem('faq').title('FAQs'),
      S.documentTypeListItem('post').title('News articles'),
    ])
