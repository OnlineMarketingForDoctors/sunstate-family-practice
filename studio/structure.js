export const SINGLETONS = ['siteSettings', 'feesPage']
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
      S.divider(),
      pages(S, 'other', 'Pages'),
      pages(S, 'service', 'Services'),
      pages(S, 'suburb', 'Suburbs'),
      S.divider(),
      S.documentTypeListItem('post').title('News articles'),
      S.listItem().title('News categories').id('newsCategory').child(
        S.documentTypeList('newsCategory').title('News categories').defaultOrdering([{field: 'order', direction: 'asc'}]),
      ),
      S.divider(),
      single(S, 'feesPage', 'Fees'),
      S.documentTypeListItem('doctor').title('Doctors'),
    ])
