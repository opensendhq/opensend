import {
  EMAIL_FRAME_CID,
  EMAIL_FRAME_COLOR_ATTRIBUTES,
  EMAIL_FRAME_COLOR_DECLARATION,
  EMAIL_FRAME_DOCTYPE,
  EMAIL_FRAME_DROPPED_TAGS,
  EMAIL_FRAME_EVENT_PREFIX,
  EMAIL_FRAME_FEATURE_ALWAYS,
  EMAIL_FRAME_FEATURE_NEVER,
  EMAIL_FRAME_FRAGMENT,
  EMAIL_FRAME_IMAGE_ATTRIBUTES,
  EMAIL_FRAME_IMAGE_PROTOCOLS,
  EMAIL_FRAME_IMAGE_SOURCES,
  EMAIL_FRAME_INLINE_DATA,
  EMAIL_FRAME_LINK_ATTRIBUTES,
  EMAIL_FRAME_LINK_MARK,
  EMAIL_FRAME_LINK_TAGS,
  EMAIL_FRAME_MAX_HEIGHT,
  EMAIL_FRAME_MIN_HEIGHT,
  EMAIL_FRAME_POLICY,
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

const isInlineData = (value: string): boolean =>
  value.toLowerCase().startsWith(EMAIL_FRAME_INLINE_DATA)

const lockLink = (element: Element, attribute: Attr, value: string): void => {
  if (value.startsWith(EMAIL_FRAME_FRAGMENT)) return
  element.removeAttribute(attribute.name)
  if (!EMAIL_FRAME_LINK_TAGS.includes(element.localName)) {
    if (isInlineData(value)) element.setAttribute(attribute.name, value)
    return
  }
  if (!value) return
  element.setAttribute('title', value)
  element.setAttribute(EMAIL_FRAME_LINK_MARK, '')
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

const lockAttribute = (
  element: Element,
  attribute: Attr,
  images: EmailFrameImages | undefined,
  allowed: Set<string>,
): void => {
  const name = attribute.name.toLowerCase()
  const value = attribute.value.trim()
  if (name.startsWith(EMAIL_FRAME_EVENT_PREFIX)) {
    element.removeAttribute(attribute.name)
    return
  }
  if (EMAIL_FRAME_LINK_ATTRIBUTES.includes(name)) {
    lockLink(element, attribute, value)
    return
  }
  const shown = emailFrameShownImage(name, value, images)
  if (shown) {
    element.setAttribute(attribute.name, shown)
    allowed.add(shown)
    return
  }
  if (EMAIL_FRAME_URL_ATTRIBUTES.includes(name) && !isInlineData(value)) {
    element.removeAttribute(attribute.name)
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
    ...Array.from(parsed.querySelectorAll('style'), (style) => style.textContent ?? ''),
    ...Array.from(
      parsed.querySelectorAll('[style]'),
      (element) => element.getAttribute('style') ?? '',
    ),
  ].join(';')

const declaresDarkScheme = (parsed: Document, css: string): boolean =>
  EMAIL_FRAME_SCHEME_DECLARATION.test(css) ||
  Array.from(parsed.querySelectorAll(EMAIL_FRAME_SCHEME_META)).some((meta) =>
    EMAIL_FRAME_SCHEME_DARK.test(meta.getAttribute('content') ?? ''),
  )

const paintsOwnColors = (parsed: Document, css: string): boolean =>
  EMAIL_FRAME_COLOR_DECLARATION.test(css) ||
  parsed.querySelector(EMAIL_FRAME_COLOR_ATTRIBUTES) !== null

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
  parsed.querySelectorAll('style').forEach((style) => {
    style.textContent = schemedEmailCss(style.textContent ?? '', scheme)
  })
  parsed.querySelectorAll('[media]').forEach((element) => {
    element.setAttribute('media', schemedEmailCss(element.getAttribute('media') ?? '', scheme))
  })
}

export const lockedEmailDocument = (
  html: string,
  scheme?: EmailFrameScheme,
  images?: EmailFrameImages,
): string => {
  if (typeof DOMParser === 'undefined') return ''
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const schemeStyle = scheme ? emailSchemeStyle(parsed, scheme) : ''
  if (scheme) setEmailScheme(parsed, scheme)
  parsed.querySelectorAll(EMAIL_FRAME_DROPPED_TAGS).forEach((element) => element.remove())
  const allowed = new Set<string>()
  parsed.querySelectorAll('*').forEach((element) => {
    Array.from(element.attributes).forEach((attribute) =>
      lockAttribute(element, attribute, images, allowed),
    )
  })

  const policy = parsed.createElement('meta')
  policy.setAttribute('http-equiv', 'Content-Security-Policy')
  policy.setAttribute('content', emailFramePolicyOf(allowed))
  const style = parsed.createElement('style')
  style.textContent = EMAIL_FRAME_STYLE + schemeStyle
  parsed.head.insertBefore(style, parsed.head.firstChild)
  parsed.head.insertBefore(policy, style)

  return EMAIL_FRAME_DOCTYPE + parsed.documentElement.outerHTML
}

export const fittedFrameHeight = (frame: HTMLIFrameElement): number => {
  const content = frame.contentDocument?.documentElement
  const height = content ? content.scrollHeight : EMAIL_FRAME_MIN_HEIGHT
  return Math.min(Math.max(height, EMAIL_FRAME_MIN_HEIGHT), EMAIL_FRAME_MAX_HEIGHT)
}
