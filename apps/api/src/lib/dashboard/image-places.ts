import {
  DASHBOARD_IMAGE_AMPERSAND,
  DASHBOARD_IMAGE_BACKGROUND_TAG,
  DASHBOARD_IMAGE_CSS_COMMENT,
  DASHBOARD_IMAGE_CSS_DECLARATION,
  DASHBOARD_IMAGE_DOUBLE_QUOTE,
  DASHBOARD_IMAGE_SINGLE_QUOTE,
  DASHBOARD_IMAGE_SRC,
  DASHBOARD_IMAGE_STYLE_ATTRIBUTE,
  DASHBOARD_IMAGE_STYLE_ELEMENT,
  DASHBOARD_IMAGE_TAG,
  DASHBOARD_IMAGE_URL,
} from '#api/constants/dashboard-images'

export const plainAddress = (written: string): string =>
  written.replace(DASHBOARD_IMAGE_AMPERSAND, '&')

const urlsIn = (css: string): string[] =>
  [...css.matchAll(DASHBOARD_IMAGE_URL)].flatMap((match) =>
    match[2] ? [plainAddress(match[2])] : [],
  )

export const cssImageAddresses = (css: string): string[] =>
  [...css.replace(DASHBOARD_IMAGE_CSS_COMMENT, ' ').matchAll(DASHBOARD_IMAGE_CSS_DECLARATION)].flatMap(
    (match) => urlsIn(match[2] ?? ''),
  )

const attributeText = (quoted: string): string =>
  quoted
    .slice(1, -1)
    .replace(DASHBOARD_IMAGE_DOUBLE_QUOTE, '"')
    .replace(DASHBOARD_IMAGE_SINGLE_QUOTE, "'")
    .replace(DASHBOARD_IMAGE_AMPERSAND, '&')

const attributeValues = (html: string, pattern: RegExp, group: number): string[] =>
  [...html.matchAll(pattern)].flatMap((match) => {
    const value = match[group]?.trim()
    return value ? [plainAddress(value)] : []
  })

export const htmlImageAddresses = (html: string): string[] => [
  ...attributeValues(html, DASHBOARD_IMAGE_TAG, 2),
  ...attributeValues(html, DASHBOARD_IMAGE_BACKGROUND_TAG, 3),
  ...[...html.matchAll(DASHBOARD_IMAGE_STYLE_ATTRIBUTE)].flatMap((match) =>
    cssImageAddresses(attributeText(match[2] ?? '')),
  ),
  ...[...html.matchAll(DASHBOARD_IMAGE_STYLE_ELEMENT)].flatMap((match) =>
    cssImageAddresses(match[2] ?? ''),
  ),
]

export const htmlImagesMentioned = (html: string): string[] => [
  ...attributeValues(html, DASHBOARD_IMAGE_SRC, 3),
  ...attributeValues(html, DASHBOARD_IMAGE_BACKGROUND_TAG, 3),
  ...[...html.matchAll(DASHBOARD_IMAGE_STYLE_ATTRIBUTE)].flatMap((match) => urlsIn(match[2] ?? '')),
  ...[...html.matchAll(DASHBOARD_IMAGE_STYLE_ELEMENT)].flatMap((match) => urlsIn(match[2] ?? '')),
]

const cssSwapped = (css: string, copies: Map<string, string>): string =>
  css.replace(DASHBOARD_IMAGE_URL, (whole: string, lead: string, address: string, tail: string) => {
    const copy = copies.get(plainAddress(address))
    return copy ? `${lead}${copy}${tail}` : whole
  })

const attributeSwapped =
  (copies: Map<string, string>) =>
  (whole: string, lead: string, quote: string, address: string): string => {
    const copy = copies.get(plainAddress(address.trim()))
    return copy ? `${lead}${quote}${copy}${quote}` : whole
  }

export const htmlImagesSwapped = (html: string, copies: Map<string, string>): string =>
  html
    .replace(DASHBOARD_IMAGE_SRC, attributeSwapped(copies))
    .replace(DASHBOARD_IMAGE_BACKGROUND_TAG, attributeSwapped(copies))
    .replace(
      DASHBOARD_IMAGE_STYLE_ATTRIBUTE,
      (_whole: string, lead: string, quoted: string) => `${lead}${cssSwapped(quoted, copies)}`,
    )
    .replace(
      DASHBOARD_IMAGE_STYLE_ELEMENT,
      (_whole: string, open: string, css: string, close: string) =>
        `${open}${cssSwapped(css, copies)}${close}`,
    )
