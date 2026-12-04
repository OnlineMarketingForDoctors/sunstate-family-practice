// Small text helpers shared by the page builders.
import {decodeHTML} from 'entities'

const ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;'}

/** Escape text for HTML, quotes included. */
export const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c])

/** Escape text for an element body (quotes left as they are). */
export const escText = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ESC[c])

export const unescape = (s) => decodeHTML(String(s ?? ''))

export const stripTags = (s) => String(s ?? '').replace(/<[^>]+>/g, '')

/** Length and slicing by character, not UTF-16 unit, so emoji count once. */
export const cpLen = (s) => Array.from(s).length
export const cpSlice = (s, a, b) => Array.from(s).slice(a, b).join('')

/** Trim the given characters from both ends. */
export function stripChars(s, chars) {
  let a = 0
  let b = s.length
  while (a < b && chars.includes(s[a])) a++
  while (b > a && chars.includes(s[b - 1])) b--
  return s.slice(a, b)
}

/** Title Case: a letter is upper case after a non-letter, lower case otherwise. */
export function titleCase(s) {
  let out = ''
  let prevLetter = false
  for (const ch of s) {
    const letter = /\p{L}/u.test(ch)
    out += letter ? (prevLetter ? ch.toLowerCase() : ch.toUpperCase()) : ch
    prevLetter = letter
  }
  return out
}

/** Collapse runs of blank lines into one line break. */
export const collapseBlankLines = (html) => html.replace(/\n\s*\n+/g, '\n')

/** JSON with ', ' and ': ' separators (or an indent), non-ASCII left as is. */
export function pyJson(value, indent = null, level = 0) {
  if (indent !== null) return JSON.stringify(value, null, indent)
  if (value === null || value === undefined) return 'null'
  if (Array.isArray(value)) return '[' + value.map((v) => pyJson(v, null, level + 1)).join(', ') + ']'
  if (typeof value === 'object') return '{' + Object.entries(value).map(([k, v]) => JSON.stringify(k) + ': ' + pyJson(v, null, level + 1)).join(', ') + '}'
  return JSON.stringify(value)
}

/** Repeat a list forever: the next item on each call. */
export class Pool {
  constructor(images) {
    this.images = images.filter(Boolean)
    this.i = 0
  }

  next() {
    if (!this.images.length) return '/assets/img/family-beach.webp'
    const img = this.images[this.i % this.images.length]
    this.i++
    return img
  }
}

/** Cycle through a fixed list of values. */
export function cycle(values) {
  let i = 0
  return () => values[i++ % values.length]
}

const JINJA_ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&#34;', "'": '&#39;'}

/** Escaping as the original Jinja templates did it ('|e'). */
export const jinjaE = (s) => (s == null ? '' : String(s).replace(/[&<>"']/g, (c) => JINJA_ESC[c]))

/** A template value: nothing for missing data. */
export const v = (s) => (s == null ? '' : String(s))
