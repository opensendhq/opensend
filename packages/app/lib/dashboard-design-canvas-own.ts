import {
  DASHBOARD_DESIGN_CANVAS_CSS_URL,
  DASHBOARD_DESIGN_CANVAS_DROPPED_URL,
  DASHBOARD_DESIGN_CANVAS_FILES_PREFIX,
  DASHBOARD_DESIGN_CANVAS_FONTS_PREFIX,
  DASHBOARD_DESIGN_CANVAS_IMAGE_TAG,
  DASHBOARD_DESIGN_CANVAS_INLINE_SCHEMES,
  DASHBOARD_DESIGN_CANVAS_LINKED_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_SRCSET_GAP,
  DASHBOARD_DESIGN_CANVAS_SRCSET_SPLIT,
} from '@/constants/dashboard-design-canvas'
import { BACKEND_URL } from '@repo/ui/constants/urls'

const placeOf = (address: string): URL | null => {
  try {
    return new URL(address, window.location.href)
  } catch {
    return null
  }
}

export const designOwnFile = (address: string): boolean => {
  const written = address.trim()
  if (DASHBOARD_DESIGN_CANVAS_INLINE_SCHEMES.test(written)) return true
  const place = placeOf(written)
  if (!place) return false
  const api = placeOf(BACKEND_URL)
  const copied =
    api !== null &&
    place.origin === api.origin &&
    place.pathname.startsWith(DASHBOARD_DESIGN_CANVAS_FILES_PREFIX)
  const hosted =
    place.origin === window.location.origin &&
    place.pathname.startsWith(DASHBOARD_DESIGN_CANVAS_FONTS_PREFIX)
  return copied || hosted
}

export const designHostedFontFile = (address: string): boolean => {
  const place = placeOf(address.trim())
  return (
    place !== null &&
    place.origin === window.location.origin &&
    place.pathname.startsWith(DASHBOARD_DESIGN_CANVAS_FONTS_PREFIX)
  )
}

export const designOwnCss = (css: string): string =>
  css.replace(DASHBOARD_DESIGN_CANVAS_CSS_URL, (whole: string, _quote: string, address: string) =>
    designOwnFile(address) ? whole : DASHBOARD_DESIGN_CANVAS_DROPPED_URL,
  )

export const designOwnFace = (css: string): boolean =>
  [...css.matchAll(DASHBOARD_DESIGN_CANVAS_CSS_URL)].every((match) =>
    designOwnFile(match[2] ?? ''),
  )

const ownSet = (srcset: string): boolean =>
  srcset
    .split(DASHBOARD_DESIGN_CANVAS_SRCSET_SPLIT)
    .every((candidate) => designOwnFile(candidate.trim().split(DASHBOARD_DESIGN_CANVAS_SRCSET_GAP)[0] ?? ''))

export const designCanvasOwnFiles = (parsed: Document): void => {
  for (const element of parsed.querySelectorAll('[style]')) {
    const style = element.getAttribute('style') ?? ''
    const kept = designOwnCss(style)
    if (kept !== style) element.setAttribute('style', kept)
  }
  for (const name of DASHBOARD_DESIGN_CANVAS_LINKED_ATTRIBUTES) {
    for (const element of parsed.querySelectorAll(`[${name}]`)) {
      if (!designOwnFile(element.getAttribute(name) ?? '')) element.removeAttribute(name)
    }
  }
  for (const element of parsed.querySelectorAll('[srcset]')) {
    if (!ownSet(element.getAttribute('srcset') ?? '')) element.removeAttribute('srcset')
  }
  for (const element of parsed.querySelectorAll('[src]')) {
    if (element.tagName === DASHBOARD_DESIGN_CANVAS_IMAGE_TAG) continue
    if (!designOwnFile(element.getAttribute('src') ?? '')) element.removeAttribute('src')
  }
}
