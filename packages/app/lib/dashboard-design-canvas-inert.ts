import {
  DASHBOARD_DESIGN_CANVAS_ANIMATION_TAGS,
  DASHBOARD_DESIGN_CANVAS_ANIMATION_TARGET,
  DASHBOARD_DESIGN_CANVAS_ANIMATION_UNSAFE,
  DASHBOARD_DESIGN_CANVAS_BLOCKED_TAGS,
  DASHBOARD_DESIGN_CANVAS_DATA_URL,
  DASHBOARD_DESIGN_CANVAS_DROPPED_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_FOCUSABLE,
  DASHBOARD_DESIGN_CANVAS_FORM_KEPT,
  DASHBOARD_DESIGN_CANVAS_HANDLER_PREFIX,
  DASHBOARD_DESIGN_CANVAS_IMAGE_DATA_URL,
  DASHBOARD_DESIGN_CANVAS_MARK_PREFIX,
  DASHBOARD_DESIGN_CANVAS_NAMING_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_RAW_STRIPPED,
  DASHBOARD_DESIGN_CANVAS_SCRIPT_URL,
  DASHBOARD_DESIGN_CANVAS_SPACE_CODE,
  DASHBOARD_DESIGN_CANVAS_UNFOCUSED,
  DASHBOARD_DESIGN_CANVAS_URL_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_URL_LIST_ATTRIBUTES,
  DASHBOARD_DESIGN_CANVAS_URL_LIST_GAP,
} from '@/constants/dashboard-design-canvas'

const compactUrl = (value: string): string =>
  [...value].filter((char) => char.charCodeAt(0) > DASHBOARD_DESIGN_CANVAS_SPACE_CODE).join('')

const unsafeUrl = (value: string): boolean => {
  const url = compactUrl(value)
  if (DASHBOARD_DESIGN_CANVAS_SCRIPT_URL.test(url)) return true
  return (
    DASHBOARD_DESIGN_CANVAS_DATA_URL.test(url) && !DASHBOARD_DESIGN_CANVAS_IMAGE_DATA_URL.test(url)
  )
}

const unsafeUrlList = (value: string): boolean =>
  unsafeUrl(value) || value.split(DASHBOARD_DESIGN_CANVAS_URL_LIST_GAP).some(unsafeUrl)

const animatesUnsafe = (element: Element, tag: string): boolean =>
  DASHBOARD_DESIGN_CANVAS_ANIMATION_TAGS.includes(tag) &&
  DASHBOARD_DESIGN_CANVAS_ANIMATION_UNSAFE.test(
    (element.getAttribute(DASHBOARD_DESIGN_CANVAS_ANIMATION_TARGET) ?? '').trim(),
  )

const unsafeAttribute = (element: Element, name: string): boolean => {
  const lower = name.toLowerCase()
  if (lower.startsWith(DASHBOARD_DESIGN_CANVAS_HANDLER_PREFIX)) return true
  if (DASHBOARD_DESIGN_CANVAS_DROPPED_ATTRIBUTES.includes(lower)) return true
  const value = element.getAttribute(name) ?? ''
  if (DASHBOARD_DESIGN_CANVAS_URL_ATTRIBUTES.includes(lower)) return unsafeUrl(value)
  return DASHBOARD_DESIGN_CANVAS_URL_LIST_ATTRIBUTES.includes(lower) && unsafeUrlList(value)
}

const elementsOf = (parsed: Document, selector: string): Element[] =>
  Array.from(Document.prototype.querySelectorAll.call(parsed, selector))

const contentsOf = (element: Element): DocumentFragment => {
  const range = new Range()
  range.selectNodeContents(element)
  return range.extractContents()
}

const withoutForms = (parsed: Document) => {
  for (const form of elementsOf(parsed, 'form')) {
    const box = document.createElement('div')
    for (const name of Element.prototype.getAttributeNames.call(form)) {
      if (!DASHBOARD_DESIGN_CANVAS_FORM_KEPT.includes(name.toLowerCase())) continue
      box.setAttribute(name, Element.prototype.getAttribute.call(form, name) ?? '')
    }
    box.append(contentsOf(form))
    Element.prototype.replaceWith.call(form, box)
  }
}

export const designCanvasUnnamed = (parsed: Document) => {
  withoutForms(parsed)
  for (const element of elementsOf(parsed, DASHBOARD_DESIGN_CANVAS_NAMING_SELECTOR)) {
    if (element instanceof HTMLImageElement) element.removeAttribute('name')
    else element.remove()
  }
}

const withoutMarks = (element: Element) => {
  for (const name of element.getAttributeNames()) {
    const lower = name.toLowerCase()
    if (
      lower.startsWith(DASHBOARD_DESIGN_CANVAS_MARK_PREFIX) ||
      DASHBOARD_DESIGN_CANVAS_RAW_STRIPPED.includes(lower)
    ) {
      element.removeAttribute(name)
    }
  }
}

const sealRaw = (parsed: Document) => {
  const wrappers = [...parsed.querySelectorAll(DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR)].filter(
    (wrapper) => !wrapper.parentElement?.closest(DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR),
  )
  for (const wrapper of wrappers) {
    for (const inner of wrapper.querySelectorAll('*')) withoutMarks(inner)
    for (const inner of wrapper.querySelectorAll(DASHBOARD_DESIGN_CANVAS_FOCUSABLE)) {
      inner.setAttribute('tabindex', DASHBOARD_DESIGN_CANVAS_UNFOCUSED)
    }
    for (const child of wrapper.children) child.setAttribute('inert', '')
  }
}

export const designCanvasInert = (parsed: Document) => {
  for (const element of parsed.querySelectorAll('*')) {
    const tag = element.tagName.toUpperCase()
    if (DASHBOARD_DESIGN_CANVAS_BLOCKED_TAGS.includes(tag) || animatesUnsafe(element, tag)) {
      element.remove()
      continue
    }
    for (const name of element.getAttributeNames()) {
      if (unsafeAttribute(element, name)) element.removeAttribute(name)
    }
  }
  sealRaw(parsed)
}
