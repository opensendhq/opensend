import {
  DASHBOARD_DESIGN_CANVAS_CSS_ESCAPE,
  DASHBOARD_DESIGN_CANVAS_CSS_INSIDE,
  DASHBOARD_DESIGN_CANVAS_CSS_LOADER,
  DASHBOARD_DESIGN_CANVAS_CSS_TOKEN,
  DASHBOARD_DESIGN_CANVAS_DRAWN_TAGS,
  DASHBOARD_DESIGN_CANVAS_DROPPED_URL,
  DASHBOARD_DESIGN_CANVAS_FILES_PREFIX,
  DASHBOARD_DESIGN_CANVAS_FONTS_PREFIX,
  DASHBOARD_DESIGN_CANVAS_IMAGE_TAG,
  DASHBOARD_DESIGN_CANVAS_INLINE_SCHEMES,
  DASHBOARD_DESIGN_CANVAS_LINKED_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_LINK_TAGS,
  DASHBOARD_DESIGN_CANVAS_PAINT_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_REFERENCE_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_SET_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_SRCSET_GAP,
  DASHBOARD_DESIGN_CANVAS_SRCSET_SPLIT,
  DASHBOARD_DESIGN_CANVAS_UNICODE_MAX,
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

const inside = (address: string): boolean =>
  address.trim().startsWith(DASHBOARD_DESIGN_CANVAS_CSS_INSIDE)

const plainName = (written: string): string =>
  written.replace(
    DASHBOARD_DESIGN_CANVAS_CSS_ESCAPE,
    (_whole: string, code: string | undefined, letter: string | undefined) => {
      const point = code ? Number.parseInt(code, 16) : 0
      if (!code || point > DASHBOARD_DESIGN_CANVAS_UNICODE_MAX) return letter ?? ''
      return String.fromCodePoint(point)
    },
  )

const cssKept = (css: string): string | null => {
  let readable = true
  const kept = css.replace(
    DASHBOARD_DESIGN_CANVAS_CSS_TOKEN,
    (token: string, double?: string, single?: string, bare?: string) => {
      const address = double ?? single ?? bare
      if (address !== undefined) {
        return inside(address) || designOwnFile(address) ? token : DASHBOARD_DESIGN_CANVAS_DROPPED_URL
      }
      if (DASHBOARD_DESIGN_CANVAS_CSS_LOADER.test(plainName(token))) readable = false
      return token
    },
  )
  return readable ? kept : null
}

export const designOwnCss = (css: string): string => cssKept(css) ?? ''

export const designOwnFace = (css: string): boolean => cssKept(css) === css

const ownSet = (srcset: string): boolean =>
  srcset
    .split(DASHBOARD_DESIGN_CANVAS_SRCSET_SPLIT)
    .every((candidate) => designOwnFile(candidate.trim().split(DASHBOARD_DESIGN_CANVAS_SRCSET_GAP)[0] ?? ''))

const ownReference = (tag: string, address: string): boolean =>
  DASHBOARD_DESIGN_CANVAS_LINK_TAGS.includes(tag) ||
  inside(address) ||
  (DASHBOARD_DESIGN_CANVAS_DRAWN_TAGS.includes(tag) && designOwnFile(address))

const ownAttribute = (tag: string, name: string, value: string): string | null => {
  if (DASHBOARD_DESIGN_CANVAS_LINKED_ATTRIBUTES.includes(name)) return designOwnFile(value) ? value : null
  if (DASHBOARD_DESIGN_CANVAS_SET_ATTRIBUTES.includes(name)) return ownSet(value) ? value : null
  if (DASHBOARD_DESIGN_CANVAS_REFERENCE_ATTRIBUTES.includes(name)) {
    return ownReference(tag, value) ? value : null
  }
  if (DASHBOARD_DESIGN_CANVAS_PAINT_ATTRIBUTES.includes(name)) return cssKept(value)
  if (name !== 'src' || tag === DASHBOARD_DESIGN_CANVAS_IMAGE_TAG) return value
  return designOwnFile(value) ? value : null
}

const ownStyle = (element: Element): string | null => {
  const written = element.getAttribute('style') ?? ''
  const kept = cssKept(written)
  if (kept !== null || !('style' in element)) return kept
  const style = element.style as CSSStyleDeclaration
  for (const name of Array.from(style)) {
    if (cssKept(style.getPropertyValue(name)) === null) style.removeProperty(name)
  }
  return cssKept(element.getAttribute('style') ?? '')
}

export const designCanvasOwnFiles = (parsed: Document): void => {
  for (const element of parsed.querySelectorAll('*')) {
    const tag = element.tagName.toUpperCase()
    for (const name of element.getAttributeNames()) {
      const lower = name.toLowerCase()
      const value = element.getAttribute(name) ?? ''
      const kept = lower === 'style' ? ownStyle(element) : ownAttribute(tag, lower, value)
      if (kept === null) element.removeAttribute(name)
      else if (kept !== element.getAttribute(name)) element.setAttribute(name, kept)
    }
  }
}
