import {
  CLIPBOARD_DROPPED_ELEMENTS,
  CLIPBOARD_FRAGMENT_END,
  CLIPBOARD_FRAGMENT_START,
  CLIPBOARD_TYPES,
} from '#ui/constants/clipboard'

const fragmentOf = (html: string) => {
  const start = html.indexOf(CLIPBOARD_FRAGMENT_START)
  const end = html.indexOf(CLIPBOARD_FRAGMENT_END)
  return start >= 0 && end > start ? html.slice(start + CLIPBOARD_FRAGMENT_START.length, end) : html
}

const fragmentBody = (html: string) => {
  const doc = new DOMParser().parseFromString(fragmentOf(html), CLIPBOARD_TYPES.TEXT_HTML)
  doc.querySelectorAll(CLIPBOARD_DROPPED_ELEMENTS).forEach((node) => node.remove())
  return doc.body
}

export const htmlCarriesText = (html: string): boolean =>
  html.trim().length > 0 && Boolean(fragmentBody(html).textContent?.trim())
