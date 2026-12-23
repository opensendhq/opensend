import { DASHBOARD_DESIGN_NEW_IMAGE } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_CANVAS_BLANK,
  DASHBOARD_DESIGN_CANVAS_BLANK_IMAGE,
  DASHBOARD_DESIGN_CANVAS_BLOCKS_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_CHROME,
  DASHBOARD_DESIGN_CANVAS_DEVICE,
  DASHBOARD_DESIGN_CANVAS_DEVICE_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_FAMILY,
  DASHBOARD_DESIGN_CANVAS_FAMILY_GAP,
  DASHBOARD_DESIGN_CANVAS_FAMILY_QUOTES,
  DASHBOARD_DESIGN_CANVAS_FONTS_MARK,
  DASHBOARD_DESIGN_CANVAS_IMAGE,
  DASHBOARD_DESIGN_CANVAS_MISSING,
  DASHBOARD_DESIGN_CANVAS_NUMBER,
  DASHBOARD_DESIGN_CANVAS_PICTURE_TAG,
  DASHBOARD_DESIGN_CANVAS_RAW_CLOSE,
  DASHBOARD_DESIGN_CANVAS_RAW_OPEN,
  DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_ROOT,
  DASHBOARD_DESIGN_CANVAS_SCHEME,
  DASHBOARD_DESIGN_CANVAS_SELECTED,
} from '@/constants/dashboard-design-canvas'
import {
  designCanvasMarkSelected,
  designCanvasSetDraggable,
  designCanvasSyncText,
} from '@/lib/dashboard-design-canvas'
import { designCanvasCss } from '@/lib/dashboard-design-canvas-css'
import {
  designCanvasOwnFiles,
  designOwnFace,
  designOwnFile,
} from '@/lib/dashboard-design-canvas-own'
import { designCanvasInert, designCanvasUnnamed } from '@/lib/dashboard-design-canvas-inert'
import type {
  DashboardDesignCanvasParsed,
  DashboardDesignCanvasRaw,
  DashboardDesignCanvasStyles,
  DashboardDesignCanvasView,
} from '@/types/interfaces/dashboard-design-canvas'
import {
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_RAW_MARK,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import { EMAIL_FRAME_SCHEMES } from '@repo/ui/constants/mail'
import { emailGoesDark } from '@repo/ui/lib/email-body-frame'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'

const missingSources = new Set<string>([DASHBOARD_DESIGN_NEW_IMAGE])

let appFamilies: Set<string> | null = null

const lengthOf = (value: string): string =>
  DASHBOARD_DESIGN_CANVAS_NUMBER.test(value) ? `${value}px` : value

const standInFor = (image: HTMLImageElement): HTMLElement => {
  const box = image.ownerDocument.createElement('div')
  const id = image.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK)
  const width = image.getAttribute('width')
  const height = image.getAttribute('height')
  if (id) box.setAttribute(DASHBOARD_DESIGN_BLOCK_MARK, id)
  box.setAttribute(DASHBOARD_DESIGN_CANVAS_MISSING, '')
  box.setAttribute('draggable', image.getAttribute('draggable') ?? 'false')
  if (image.hasAttribute(DASHBOARD_DESIGN_CANVAS_SELECTED)) {
    box.setAttribute(DASHBOARD_DESIGN_CANVAS_SELECTED, '')
  }
  if (width) box.style.width = `min(${lengthOf(width)}, 100%)`
  if (height) box.style.height = lengthOf(height)
  box.textContent = image.getAttribute('alt')?.trim() || DASHBOARD_DESIGN_CANVAS_IMAGE()
  return box
}

const blankOut = (image: HTMLImageElement) => {
  if (image.parentElement?.tagName === DASHBOARD_DESIGN_CANVAS_PICTURE_TAG) {
    for (const source of image.parentElement.querySelectorAll('source')) source.remove()
  }
  image.removeAttribute('srcset')
  image.setAttribute('src', DASHBOARD_DESIGN_CANVAS_BLANK_IMAGE)
  image.setAttribute(DASHBOARD_DESIGN_CANVAS_BLANK, '')
}

const hideMissing = (image: HTMLImageElement) => {
  if (image.closest(DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR)) blankOut(image)
  else image.replaceWith(standInFor(image))
}

const showMissing = (image: HTMLImageElement) => {
  if (image.hasAttribute(DASHBOARD_DESIGN_CANVAS_BLANK)) return
  const source = image.getAttribute('src')
  if (source) missingSources.add(source)
  if (image.isConnected || image.parentNode) hideMissing(image)
}

const swapKnownMissing = (parsed: Document) => {
  for (const image of parsed.querySelectorAll('img')) {
    const source = image.getAttribute('src')
    if (!source || missingSources.has(source) || !designOwnFile(source)) hideMissing(image)
  }
}

const shownScheme = (parsed: Document, scheme: EmailFrameScheme): EmailFrameScheme =>
  scheme === EMAIL_FRAME_SCHEMES.LIGHT || emailGoesDark(parsed) ? scheme : EMAIL_FRAME_SCHEMES.LIGHT

const rewriteSheets = (parsed: Document, styles: DashboardDesignCanvasStyles) => {
  for (const sheet of parsed.querySelectorAll('style')) {
    const media = sheet.getAttribute('media')
    const css = sheet.textContent ?? ''
    sheet.removeAttribute('media')
    sheet.textContent = designCanvasCss(media ? `@media ${media}{${css}}` : css, styles)
  }
}

const rawsOf = (
  blocks: DashboardDesignBlock[],
  parentId: string | null,
  into: Map<string, DashboardDesignCanvasRaw>,
): Map<string, DashboardDesignCanvasRaw> => {
  for (const block of blocks) {
    if (block.kind === DASHBOARD_DESIGN_KINDS.HTML) {
      into.set(block.id, { text: block.text ?? '', parentId })
    }
    rawsOf(block.children ?? [], block.id, into)
  }
  return into
}

const withoutRawText = (html: string, raws: Map<string, DashboardDesignCanvasRaw>): string => {
  let out = ''
  let from = 0
  for (const match of html.matchAll(DASHBOARD_DESIGN_CANVAS_RAW_OPEN)) {
    const raw = raws.get(match[1] ?? '')
    const end = match.index + match[0].length
    if (match.index < from || !raw) continue
    if (!html.startsWith(`${raw.text}${DASHBOARD_DESIGN_CANVAS_RAW_CLOSE}`, end)) continue
    out += html.slice(from, end)
    from = end + raw.text.length
  }
  return out + html.slice(from)
}

const holderOf = (element: Element): string | null =>
  element.parentElement
    ?.closest(DASHBOARD_DESIGN_CANVAS_BLOCKS_SELECTOR)
    ?.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK) ?? null

const fillRaws = (parsed: Document, raws: Map<string, DashboardDesignCanvasRaw>) => {
  const filled = new Set<string>()
  for (const wrapper of parsed.querySelectorAll(DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR)) {
    const id = wrapper.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK) ?? ''
    const raw = raws.get(id)
    if (!wrapper.isConnected) continue
    if (!raw || filled.has(id) || holderOf(wrapper) !== raw.parentId) {
      wrapper.removeAttribute(DASHBOARD_DESIGN_RAW_MARK)
      wrapper.removeAttribute(DASHBOARD_DESIGN_BLOCK_MARK)
      continue
    }
    const holder = parsed.createElement('div')
    holder.innerHTML = raw.text
    wrapper.replaceChildren(...holder.childNodes)
    filled.add(id)
  }
}

const parse = (html: string, view: DashboardDesignCanvasView): DashboardDesignCanvasParsed => {
  const { scheme } = view
  const raws = rawsOf(view.drawn, null, new Map())
  const parsed = new DOMParser().parseFromString(withoutRawText(html, raws), 'text/html')
  const styles: DashboardDesignCanvasStyles = { scheme, faces: [] }
  designCanvasUnnamed(parsed)
  fillRaws(parsed, raws)
  designCanvasUnnamed(parsed)
  const shown = shownScheme(parsed, scheme)
  designCanvasInert(parsed)
  designCanvasOwnFiles(parsed)
  rewriteSheets(parsed, styles)
  swapKnownMissing(parsed)
  return {
    sheets: [...parsed.head.querySelectorAll('style')].map((sheet) =>
      document.importNode(sheet, true),
    ),
    nodes: [...parsed.body.childNodes].map((node) => document.importNode(node, true)),
    page: parsed.body.getAttribute('style'),
    name: parsed.body.getAttribute('class'),
    fonts: styles.faces.filter(designOwnFace),
    scheme: shown,
  }
}

const imageHeights = (root: ShadowRoot): Map<string, number> => {
  const heights = new Map<string, number>()
  for (const image of root.querySelectorAll<HTMLImageElement>('img')) {
    const id = image.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK)
    const height = image.getBoundingClientRect().height
    if (id && height > 0) heights.set(id, height)
  }
  return heights
}

const settleImages = (root: ShadowRoot, heights: Map<string, number>) => {
  for (const image of root.querySelectorAll<HTMLImageElement>('img')) {
    if (image.hasAttribute(DASHBOARD_DESIGN_CANVAS_BLANK)) continue
    if (image.complete && image.naturalWidth === 0) {
      showMissing(image)
      continue
    }
    image.addEventListener('error', () => showMissing(image), { once: true })
    const id = image.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK)
    const held = id ? heights.get(id) : undefined
    if (!held || image.complete) continue
    const own = image.style.minHeight
    image.style.minHeight = `${held}px`
    image.addEventListener(
      'load',
      () => {
        image.style.minHeight = own
      },
      { once: true },
    )
  }
}

const familyOf = (value: string): string =>
  value.replace(DASHBOARD_DESIGN_CANVAS_FAMILY_QUOTES, '').trim().toLowerCase()

const familiesOfApp = (held: Element | null): Set<string> => {
  if (appFamilies) return appFamilies
  held?.remove()
  const stacks = [document.documentElement, document.body].flatMap((element) =>
    getComputedStyle(element).fontFamily.split(DASHBOARD_DESIGN_CANVAS_FAMILY_GAP),
  )
  appFamilies = new Set(
    [...Array.from(document.fonts, (face) => face.family), ...stacks].map(familyOf),
  )
  return appFamilies
}

const hoistable = (faces: string[], taken: Set<string>): string => {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(faces.join('\n'))
  return Array.from(sheet.cssRules)
    .filter(
      (rule) =>
        rule instanceof CSSFontFaceRule &&
        !taken.has(familyOf(rule.style.getPropertyValue(DASHBOARD_DESIGN_CANVAS_FAMILY))),
    )
    .map((rule) => rule.cssText)
    .join('\n')
}

export const designCanvasFonts = (faces: string[] | null) => {
  const held = document.head.querySelector(`style[${DASHBOARD_DESIGN_CANVAS_FONTS_MARK}]`)
  if (!faces || faces.length === 0) {
    held?.remove()
    return
  }
  const taken = familiesOfApp(held)
  const css = hoistable(faces, taken)
  const kept = held?.isConnected ? held : null
  if (!css) {
    kept?.remove()
    return
  }
  if (kept) {
    if (kept.textContent !== css) kept.textContent = css
    return
  }
  const sheet = document.createElement('style')
  sheet.setAttribute(DASHBOARD_DESIGN_CANVAS_FONTS_MARK, '')
  sheet.textContent = css
  document.head.append(sheet)
}

export const designCanvasPaint = (
  root: ShadowRoot,
  html: string | null,
  view: DashboardDesignCanvasView,
): EmailFrameScheme => {
  const heights = imageHeights(root)
  const parsed = html === null ? null : parse(html, view)
  const scrolled = root.querySelector(DASHBOARD_DESIGN_CANVAS_DEVICE_SELECTOR)?.scrollLeft ?? 0
  const chrome = document.createElement('style')
  const device = document.createElement('div')
  const canvas = document.createElement('div')
  chrome.textContent = DASHBOARD_DESIGN_CANVAS_CHROME
  device.setAttribute(DASHBOARD_DESIGN_CANVAS_DEVICE, '')
  if (parsed?.page) canvas.setAttribute('style', parsed.page)
  if (parsed?.name) canvas.setAttribute('class', parsed.name)
  canvas.setAttribute(DASHBOARD_DESIGN_CANVAS_ROOT, '')
  canvas.setAttribute(DASHBOARD_DESIGN_CANVAS_SCHEME, parsed?.scheme ?? view.scheme)
  canvas.append(...(parsed?.nodes ?? []))
  device.append(canvas)
  device.addEventListener('scroll', () => {
    if (device.scrollTop !== 0) device.scrollTop = 0
  })
  root.replaceChildren(chrome, ...(parsed?.sheets ?? []), device)
  device.scrollLeft = scrolled
  designCanvasFonts(parsed?.fonts ?? null)
  settleImages(root, heights)
  designCanvasSetDraggable(root, true)
  designCanvasMarkSelected(root, view.selectedId)
  designCanvasSyncText(root, view.body)
  return parsed?.scheme ?? EMAIL_FRAME_SCHEMES.LIGHT
}
