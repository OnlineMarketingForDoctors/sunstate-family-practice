// Minifies a page body's HTML (write() in lib/site/pages.js), so both the page and the copy of it in Next's inline
// page data are smaller. Conservative, so pages look the same:
// - <pre>, <textarea>, <script> and <style> are left exactly as they are;
// - comments go (except conditional ones);
// - every run of whitespace becomes one space, which the browser renders the same;
// - whitespace next to the tags of block elements (sections, paragraphs, headings, tables...) goes, as it is never
//   drawn there. Tags that can sit inline (a, span, img, li, button...) keep their single space, which can show.

const KEEP = /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi
const BLOCK = [
  'address', 'article', 'aside', 'blockquote', 'body', 'caption', 'col', 'colgroup', 'dd', 'details', 'dialog', 'div',
  'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h[1-6]', 'head', 'header', 'hgroup', 'hr', 'html',
  'legend', 'link', 'main', 'meta', 'nav', 'ol', 'p', 'section', 'source', 'summary', 'table', 'tbody', 'td', 'tfoot',
  'th', 'thead', 'title', 'tr', 'ul',
].join('|')
const AROUND_BLOCK = new RegExp(`\\s*(<\\/?(?:${BLOCK})(?=[\\s/>])[^>]*>)\\s*`, 'gi')

export function minifyHtml(html) {
  const kept = []
  return html
    .replace(KEEP, (m) => `\u0000${kept.push(m) - 1}\u0000`)
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/\s+/g, ' ')
    .replace(AROUND_BLOCK, '$1')
    .trim()
    .replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i])
}
