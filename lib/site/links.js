// External links (another website) open in a new tab and carry rel="nofollow": externalLinks() runs on every page's
// HTML in write() (pages.js), and extLink() gives the header and footer (components/SiteChrome.js) the same attributes.
// Links to this site, tel:, mailto: and in-page anchors are left as they are.

// this site's own addresses, absolute links to which are internal
const OWN_HOSTS = ['sunstatefamilypractice.com.au', 'www.sunstatefamilypractice.com.au', 'sunstate-family-practice.vercel.app']

export function isExternal(href) {
  const m = /^(?:https?:)?\/\/([^/?#:]+)/i.exec(String(href || '').trim())
  return Boolean(m) && !OWN_HOSTS.includes(m[1].toLowerCase())
}

const REL = ['noopener', 'nofollow']

/** target and rel for an external link (JSX props), or nothing for an internal one. */
export function extLink(href) {
  return isExternal(href) ? {target: '_blank', rel: REL.join(' ')} : {}
}

/** Add target="_blank" and rel="noopener nofollow" to every external <a> in the HTML, keeping any other rel values. */
export function externalLinks(html) {
  return String(html || '').replace(/<a\b([^>]*)>/gi, (whole, attrs) => {
    const href = /\shref="([^"]*)"/i.exec(attrs)
    if (!href || !isExternal(href[1].replaceAll('&amp;', '&'))) return whole
    const relMatch = /\srel="([^"]*)"/i.exec(attrs)
    const rel = [...new Set([...(relMatch ? relMatch[1].split(/\s+/).filter(Boolean) : []), ...REL])].join(' ')
    let out = relMatch ? attrs.replace(relMatch[0], ` rel="${rel}"`) : `${attrs} rel="${rel}"`
    out = /\starget="[^"]*"/i.test(out) ? out.replace(/\starget="[^"]*"/i, ' target="_blank"') : `${out} target="_blank"`
    return `<a${out}>`
  })
}
