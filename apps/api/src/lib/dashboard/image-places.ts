import { DASHBOARD_LOCAL_HOSTS } from '#api/constants/dashboard'
import {
  DASHBOARD_FONT_FACE,
  DASHBOARD_HOSTED_FONT_PATHS,
  DASHBOARD_HOSTED_FONT_URL,
  DASHBOARD_IMAGE_AMPERSAND,
  DASHBOARD_IMAGE_ATTRIBUTE_TAIL,
  DASHBOARD_IMAGE_BACKGROUND_TAG,
  DASHBOARD_IMAGE_CSS_COMMENT,
  DASHBOARD_IMAGE_CSS_DECLARATION,
  DASHBOARD_IMAGE_DOUBLE_QUOTE,
  DASHBOARD_IMAGE_DROPPED,
  DASHBOARD_IMAGE_SET,
  DASHBOARD_IMAGE_SET_TEXT,
  DASHBOARD_IMAGE_SINGLE_QUOTE,
  DASHBOARD_IMAGE_SRC,
  DASHBOARD_IMAGE_STYLE_ATTRIBUTE,
  DASHBOARD_IMAGE_STYLE_ELEMENT,
  DASHBOARD_IMAGE_TAG,
  DASHBOARD_IMAGE_URL,
  DASHBOARD_MARKDOWN_DEFINITION,
  DASHBOARD_MARKDOWN_IMAGE,
  DASHBOARD_MARKDOWN_IMAGE_REFERENCE,
  DASHBOARD_MARKDOWN_LABEL_SPACES,
} from '#api/constants/dashboard-images'
import type { DashboardHostedFont } from '#api/types/interfaces/dashboard-images'

export const plainAddress = (written: string): string =>
  written.replace(DASHBOARD_IMAGE_AMPERSAND, '&')

const urlOf = (address: string): URL | null => {
  try {
    return new URL(address)
  } catch {
    return null
  }
}

const ourFontHost = (host: string, appUrl: string | null): boolean =>
  DASHBOARD_LOCAL_HOSTS.includes(host) ||
  (appUrl !== null && urlOf(appUrl)?.hostname.toLowerCase() === host)

export const hostedFontOf = (
  address: string,
  appUrl: string | null,
): DashboardHostedFont | null => {
  const url = urlOf(address)
  const font = url ? DASHBOARD_HOSTED_FONT_PATHS.get(url.pathname) : undefined
  return url && font && ourFontHost(url.hostname.toLowerCase(), appUrl) ? font : null
}

export const hostedFontsRebased = (html: string, appUrl: string | null): string =>
  appUrl
    ? html.replace(
        DASHBOARD_HOSTED_FONT_URL,
        (whole: string, lead: string, origin: string | undefined, path: string, tail: string) => {
          const host = origin ? urlOf(origin)?.hostname.toLowerCase() : undefined
          if (origin && (!host || !ourFontHost(host, appUrl))) return whole
          return `${lead}${appUrl}${path}${tail}`
        },
      )
    : html

const addressesBy = (css: string, pattern: RegExp): string[] =>
  [...css.matchAll(pattern)].flatMap((match) => (match[2] ? [plainAddress(match[2])] : []))

export const urlsIn = (css: string): string[] => [
  ...addressesBy(css, DASHBOARD_IMAGE_URL),
  ...[...css.matchAll(DASHBOARD_IMAGE_SET)].flatMap((match) =>
    addressesBy(match[0], DASHBOARD_IMAGE_SET_TEXT),
  ),
]

export const cssImageAddresses = (css: string): string[] =>
  [...css.replace(DASHBOARD_IMAGE_CSS_COMMENT, ' ').matchAll(DASHBOARD_IMAGE_CSS_DECLARATION)].flatMap(
    (match) => urlsIn(match[2] ?? ''),
  )

export const cssFontAddresses = (css: string): string[] =>
  [...css.replace(DASHBOARD_IMAGE_CSS_COMMENT, ' ').matchAll(DASHBOARD_FONT_FACE)].flatMap((match) =>
    urlsIn(match[0]),
  )

export const htmlFontAddresses = (html: string): string[] =>
  [...html.matchAll(DASHBOARD_IMAGE_STYLE_ELEMENT)].flatMap((match) =>
    cssFontAddresses(match[2] ?? ''),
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

const markdownLabel = (label: string): string =>
  label.trim().replace(DASHBOARD_MARKDOWN_LABEL_SPACES, ' ').toLowerCase()

export const markdownImageAddresses = (text: string): string[] => {
  const defined = new Map<string, string>()
  for (const match of text.matchAll(DASHBOARD_MARKDOWN_DEFINITION)) {
    const label = markdownLabel(match[1] ?? '')
    if (label && !defined.has(label)) defined.set(label, match[2] ?? '')
  }
  const referenced = [...text.matchAll(DASHBOARD_MARKDOWN_IMAGE_REFERENCE)].flatMap((match) => {
    const [, alt, closed, label] = match
    const address = closed ? defined.get(markdownLabel(label || alt || '')) : undefined
    return address ? [plainAddress(address)] : []
  })
  return [
    ...[...text.matchAll(DASHBOARD_MARKDOWN_IMAGE)].flatMap((match) =>
      match[1] ? [plainAddress(match[1])] : [],
    ),
    ...referenced,
    ...htmlImageAddresses(text),
  ]
}

export const htmlImagesMentioned = (html: string): string[] => [
  ...attributeValues(html, DASHBOARD_IMAGE_SRC, 3),
  ...attributeValues(html, DASHBOARD_IMAGE_BACKGROUND_TAG, 3),
  ...[...html.matchAll(DASHBOARD_IMAGE_STYLE_ATTRIBUTE)].flatMap((match) => urlsIn(match[2] ?? '')),
  ...[...html.matchAll(DASHBOARD_IMAGE_STYLE_ELEMENT)].flatMap((match) => urlsIn(match[2] ?? '')),
]

const addressSwapped =
  (copies: Map<string, string | null>, dropped: string) =>
  (whole: string, lead: string, address: string, tail: string): string => {
    const copy = copies.get(plainAddress(address))
    if (copy === null) return dropped
    return copy ? `${lead}${copy}${tail}` : whole
  }

const cssSwapped = (css: string, copies: Map<string, string | null>): string =>
  css
    .replace(DASHBOARD_IMAGE_URL, addressSwapped(copies, DASHBOARD_IMAGE_DROPPED))
    .replace(DASHBOARD_IMAGE_SET, (set: string) =>
      set.replace(
        DASHBOARD_IMAGE_SET_TEXT,
        (whole: string, lead: string, address: string, tail: string) =>
          addressSwapped(copies, `${lead.charAt(0)}${DASHBOARD_IMAGE_DROPPED}`)(
            whole,
            lead,
            address,
            tail,
          ),
      ),
    )

const attributeSwapped =
  (copies: Map<string, string | null>) =>
  (whole: string, lead: string, quote: string, address: string): string => {
    const copy = copies.get(plainAddress(address.trim()))
    if (copy === null) return lead.replace(DASHBOARD_IMAGE_ATTRIBUTE_TAIL, '').trimEnd()
    return copy ? `${lead}${quote}${copy}${quote}` : whole
  }

export const htmlImagesSwapped = (html: string, copies: Map<string, string | null>): string =>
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
