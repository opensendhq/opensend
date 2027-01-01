import {
  EMAIL_FRAME_CID,
  EMAIL_FRAME_COLOR_ATTRIBUTES,
  EMAIL_FRAME_COLOR_DECLARATION,
  EMAIL_FRAME_DOCTYPE,
  EMAIL_FRAME_DRAWN_IMAGE_TAGS,
  EMAIL_FRAME_DROPPED_TAGS,
  EMAIL_FRAME_EVENT_PREFIX,
  EMAIL_FRAME_FEATURE_ALWAYS,
  EMAIL_FRAME_FEATURE_NEVER,
  EMAIL_FRAME_FIRST_BREAK_TAGS,
  EMAIL_FRAME_FRAGMENT,
  EMAIL_FRAME_IMAGE_ATTRIBUTES,
  EMAIL_FRAME_IMAGE_PROTOCOLS,
  EMAIL_FRAME_IMAGE_SOURCES,
  EMAIL_FRAME_INLINE_DATA,
  EMAIL_FRAME_LINE_BREAK,
  EMAIL_FRAME_LINK_ATTRIBUTES,
  EMAIL_FRAME_LINK_MARK,
  EMAIL_FRAME_LINK_TAGS,
  EMAIL_FRAME_MAX_HEIGHT,
  EMAIL_FRAME_MIN_HEIGHT,
  EMAIL_FRAME_POLICY,
  EMAIL_FRAME_READINGS,
  EMAIL_FRAME_SCHEMES,
  EMAIL_FRAME_SCHEME_DARK,
  EMAIL_FRAME_SCHEME_DECLARATION,
  EMAIL_FRAME_SCHEME_FEATURE,
  EMAIL_FRAME_SCHEME_META,
  EMAIL_FRAME_SCHEME_STYLES,
  EMAIL_FRAME_SOURCE_UNSAFE,
  EMAIL_FRAME_STYLE,
  EMAIL_FRAME_URL_ATTRIBUTES,
} from '#ui/constants/mail'
import type { EmailFrameImages, EmailFrameScheme } from '#ui/types/types/mail'

const elementsOf = (parsed: Document, selector: string): Element[] =>
  Array.from(Document.prototype.querySelectorAll.call(parsed, selector))

const attributeOf = (element: Element, name: string): string =>
  Element.prototype.getAttribute.call(element, name) ?? ''

const setAttribute = (element: Element, name: string, value: string): void =>
  Element.prototype.setAttribute.call(element, name, value)

const dropAttribute = (element: Element, name: string): void =>
  Element.prototype.removeAttribute.call(element, name)

const isInlineData = (value: string): boolean =>
  value.toLowerCase().startsWith(EMAIL_FRAME_INLINE_DATA)

const lockLink = (element: Element, name: string, value: string): void => {
  if (value.startsWith(EMAIL_FRAME_FRAGMENT)) return
  if (EMAIL_FRAME_DRAWN_IMAGE_TAGS.includes(element.localName) && isInlineData(value)) return
  dropAttribute(element, name)
  if (!value || !EMAIL_FRAME_LINK_TAGS.includes(element.localName)) return
  setAttribute(element, 'title', value)
  setAttribute(element, EMAIL_FRAME_LINK_MARK, '')
}

export const emailFrameSourceOf = (given: string | null): string | null => {
  if (!given) return null
  try {
    const address = new URL(given)
    const shown =
      EMAIL_FRAME_IMAGE_PROTOCOLS.includes(address.protocol) &&
      !address.username &&
      !address.password &&
      !EMAIL_FRAME_SOURCE_UNSAFE.test(address.href)
    return shown ? address.href : null
  } catch {
    return null
  }
}

export const emailFrameShownImage = (
  name: string,
  value: string,
  images: EmailFrameImages | undefined,
): string | null =>
  images && EMAIL_FRAME_IMAGE_ATTRIBUTES.includes(name) && EMAIL_FRAME_CID.test(value)
    ? emailFrameSourceOf(images(value))
    : null

export const emailFrameOwnImage = (
  name: string,
  value: string,
  own: string | undefined,
): string | null => {
  if (!own || !EMAIL_FRAME_IMAGE_ATTRIBUTES.includes(name)) return null
  const address = emailFrameSourceOf(value)
  return address?.startsWith(own) ? address : null
}

const lockAttribute = (
  element: Element,
  written: string,
  images: EmailFrameImages | undefined,
  allowed: Set<string>,
  own: string | undefined,
): void => {
  const name = written.toLowerCase()
  const value = attributeOf(element, written).trim()
  if (name.startsWith(EMAIL_FRAME_EVENT_PREFIX)) {
    dropAttribute(element, written)
    return
  }
  if (EMAIL_FRAME_LINK_ATTRIBUTES.includes(name)) {
    lockLink(element, written, value)
    return
  }
  const shown = emailFrameShownImage(name, value, images)
  if (shown) {
    setAttribute(element, written, shown)
    allowed.add(shown)
    return
  }
  const ours = emailFrameOwnImage(name, value, own)
  if (ours) {
    setAttribute(element, written, ours)
    return
  }
  const isShownImage = EMAIL_FRAME_IMAGE_ATTRIBUTES.includes(name) && allowed.has(value)
  if (EMAIL_FRAME_URL_ATTRIBUTES.includes(name) && !isInlineData(value) && !isShownImage) {
    dropAttribute(element, written)
  }
}

export const emailFramePolicyOf = (allowed: Iterable<string>): string => {
  const sources = [...allowed]
  return sources.length === 0
    ? EMAIL_FRAME_POLICY
    : EMAIL_FRAME_POLICY.replace(
        EMAIL_FRAME_IMAGE_SOURCES,
        [EMAIL_FRAME_IMAGE_SOURCES, ...sources].join(' '),
      )
}

const emailCss = (parsed: Document): string =>
  [
    ...elementsOf(parsed, 'style').map((style) => style.textContent ?? ''),
    ...elementsOf(parsed, '[style]').map((element) => attributeOf(element, 'style')),
  ].join(';')

const declaresDarkScheme = (parsed: Document, css: string): boolean =>
  EMAIL_FRAME_SCHEME_DECLARATION.test(css) ||
  elementsOf(parsed, EMAIL_FRAME_SCHEME_META).some((meta) =>
    EMAIL_FRAME_SCHEME_DARK.test(attributeOf(meta, 'content')),
  )

const paintsOwnColors = (parsed: Document, css: string): boolean =>
  EMAIL_FRAME_COLOR_DECLARATION.test(css) ||
  elementsOf(parsed, EMAIL_FRAME_COLOR_ATTRIBUTES).length > 0

export const emailGoesDark = (parsed: Document): boolean => {
  const css = emailCss(parsed)
  return declaresDarkScheme(parsed, css) || !paintsOwnColors(parsed, css)
}

const emailSchemeStyle = (parsed: Document, scheme: EmailFrameScheme): string =>
  scheme === EMAIL_FRAME_SCHEMES.LIGHT || emailGoesDark(parsed)
    ? EMAIL_FRAME_SCHEME_STYLES[scheme]
    : ''

export const schemedEmailCss = (css: string, scheme: EmailFrameScheme): string =>
  css.replace(EMAIL_FRAME_SCHEME_FEATURE, (_feature: string, asked: string) =>
    asked.toLowerCase() === scheme ? EMAIL_FRAME_FEATURE_ALWAYS : EMAIL_FRAME_FEATURE_NEVER,
  )

const setEmailScheme = (parsed: Document, scheme: EmailFrameScheme): void => {
  elementsOf(parsed, 'style').forEach((style) => {
    style.textContent = schemedEmailCss(style.textContent ?? '', scheme)
  })
  elementsOf(parsed, '[media]').forEach((element) => {
    setAttribute(element, 'media', schemedEmailCss(attributeOf(element, 'media'), scheme))
  })
}

const parsedEmail = (html: string): Document =>
  new DOMParser().parseFromString(EMAIL_FRAME_DOCTYPE + html, 'text/html')

const keepFirstBreak = (element: Element): void => {
  const first = element.firstChild
  const text = first?.nodeType === Node.TEXT_NODE ? (first.nodeValue ?? '') : ''
  if (first && text.startsWith(EMAIL_FRAME_LINE_BREAK)) {
    first.nodeValue = EMAIL_FRAME_LINE_BREAK + text
  }
}

const lockedOnce = (
  html: string,
  scheme: EmailFrameScheme | undefined,
  images: EmailFrameImages | undefined,
  allowed: Set<string>,
  own: string | undefined,
): string => {
  const parsed = parsedEmail(html)
  if (scheme) setEmailScheme(parsed, scheme)
  elementsOf(parsed, EMAIL_FRAME_DROPPED_TAGS).forEach((element) => element.remove())
  elementsOf(parsed, '*').forEach((element) => {
    const names = Element.prototype.getAttributeNames.call(element)
    names.forEach((name) => lockAttribute(element, name, images, allowed, own))
  })
  elementsOf(parsed, EMAIL_FRAME_FIRST_BREAK_TAGS)
    .filter((element) => element instanceof HTMLElement)
    .forEach(keepFirstBreak)
  return elementsOf(parsed, 'html')[0]?.outerHTML ?? ''
}

const emailFrameHead = (allowed: Set<string>, schemeStyle: string): string => {
  const policy = document.createElement('meta')
  policy.setAttribute('http-equiv', 'Content-Security-Policy')
  policy.setAttribute('content', emailFramePolicyOf(allowed))
  const style = document.createElement('style')
  style.textContent = EMAIL_FRAME_STYLE + schemeStyle
  return policy.outerHTML + style.outerHTML
}

export const lockedEmailDocument = (
  html: string,
  scheme?: EmailFrameScheme,
  images?: EmailFrameImages,
  own?: string,
): string => {
  if (typeof DOMParser === 'undefined') return ''
  const schemeStyle = scheme ? emailSchemeStyle(parsedEmail(html), scheme) : ''
  const allowed = new Set<string>(own ? [own] : [])
  let page = html
  for (let reading = 0; reading < EMAIL_FRAME_READINGS; reading += 1) {
    const locked = lockedOnce(page, scheme, images, allowed, own)
    if (locked === page) {
      return EMAIL_FRAME_DOCTYPE + emailFrameHead(allowed, schemeStyle) + page
    }
    page = locked
  }
  return ''
}

export const fittedFrameHeight = (
  frame: HTMLIFrameElement,
  least: number = EMAIL_FRAME_MIN_HEIGHT,
): number => {
  const content = frame.contentDocument ? elementsOf(frame.contentDocument, 'html')[0] : undefined
  if (!content) return Math.max(least, EMAIL_FRAME_MIN_HEIGHT)
  const whole = content.scrollHeight
  const height =
    whole > frame.clientHeight ? whole : Math.ceil(content.getBoundingClientRect().height)
  return Math.min(Math.max(height, least), EMAIL_FRAME_MAX_HEIGHT)
}
