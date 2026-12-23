import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import type {
  DashboardDesignCanvasDrop,
  DashboardDesignCanvasPositions,
  DashboardDesignCanvasTarget,
} from '@/types/interfaces/dashboard-design-canvas'
import {
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_PAGE_MARK,
  DASHBOARD_DESIGN_RAW_MARK,
  DASHBOARD_DESIGN_VARIABLE_MARK,
} from '@repo/api/constants/dashboard-design'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL_FRAME_SCHEMES } from '@repo/ui/constants/mail'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'

export const DASHBOARD_DESIGN_CANVAS_POSITIONS: DashboardDesignCanvasPositions = {
  BEFORE: 'before',
  AFTER: 'after',
  INSIDE: 'inside',
}

export const DASHBOARD_DESIGN_CANVAS_END_TARGET: DashboardDesignCanvasTarget = {
  overId: null,
  position: DASHBOARD_DESIGN_CANVAS_POSITIONS.AFTER,
  side: DASHBOARD_DESIGN_CANVAS_POSITIONS.AFTER,
  index: 0,
}

export const DASHBOARD_DESIGN_CANVAS_MARK_PREFIX: string = 'data-canvas-'

export const DASHBOARD_DESIGN_CANVAS_ROOT: string = 'data-canvas-root'

export const DASHBOARD_DESIGN_CANVAS_SELECTED: string = 'data-canvas-selected'

export const DASHBOARD_DESIGN_CANVAS_EDITING: string = 'data-canvas-editing'

export const DASHBOARD_DESIGN_CANVAS_DRAGGING: string = 'data-canvas-dragging'

export const DASHBOARD_DESIGN_CANVAS_GHOST: string = 'data-canvas-ghost'

export const DASHBOARD_DESIGN_CANVAS_GHOST_KIND: string = 'data-canvas-ghost-kind'

export const DASHBOARD_DESIGN_CANVAS_MISSING: string = 'data-canvas-missing'

export const DASHBOARD_DESIGN_CANVAS_DEVICE: string = 'data-canvas-device'

export const DASHBOARD_DESIGN_CANVAS_SCHEME: string = 'data-canvas-scheme'

export const DASHBOARD_DESIGN_CANVAS_BLANK: string = 'data-canvas-blank'

export const DASHBOARD_DESIGN_CANVAS_CONTAINER: string = 'design-canvas'

export const DASHBOARD_DESIGN_CANVAS_ROOT_SELECTOR: string = `[${DASHBOARD_DESIGN_CANVAS_ROOT}]`

export const DASHBOARD_DESIGN_CANVAS_DEVICE_SELECTOR: string = `[${DASHBOARD_DESIGN_CANVAS_DEVICE}]`

export const DASHBOARD_DESIGN_CANVAS_RAW_SELECTOR: string = `[${DASHBOARD_DESIGN_RAW_MARK}]`

export const DASHBOARD_DESIGN_CANVAS_RAW_OPEN: RegExp = new RegExp(
  `<div ${DASHBOARD_DESIGN_BLOCK_MARK}="([^"]*)" ${DASHBOARD_DESIGN_RAW_MARK}=""[^>]*>`,
  'g',
)

export const DASHBOARD_DESIGN_CANVAS_RAW_CLOSE: string = '</div>'

export const DASHBOARD_DESIGN_CANVAS_ZOOM_VARIABLE: string = '--design-canvas-zoom'

export const DASHBOARD_DESIGN_CANVAS_DESKTOP_MIN: number = 640

export const DASHBOARD_DESIGN_CANVAS_ZOOM_STEPS: number = 1000

export const DASHBOARD_DESIGN_CANVAS_DARK_PAPER: string = '#0a0a0b'

export const DASHBOARD_DESIGN_CANVAS_DARK_INK: string = '#edeef0'

export const DASHBOARD_DESIGN_CANVAS_BLOCKS_SELECTOR: string = `[${DASHBOARD_DESIGN_BLOCK_MARK}]`

export const DASHBOARD_DESIGN_CANVAS_SELECTED_SELECTOR: string = `[${DASHBOARD_DESIGN_CANVAS_SELECTED}]`

export const DASHBOARD_DESIGN_CANVAS_EDITING_SELECTOR: string = `[${DASHBOARD_DESIGN_CANVAS_EDITING}]`

export const DASHBOARD_DESIGN_CANVAS_DRAGGING_SELECTOR: string = `[${DASHBOARD_DESIGN_CANVAS_DRAGGING}]`

export const DASHBOARD_DESIGN_CANVAS_VARIABLES_SELECTOR: string = `[${DASHBOARD_DESIGN_VARIABLE_MARK}]`

export const DASHBOARD_DESIGN_CANVAS_CELL_SELECTOR: string = ':scope > tbody > tr > td'

export const DASHBOARD_DESIGN_CANVAS_WIDTH_VARIABLE: string = '--design-canvas-width'

export const DASHBOARD_DESIGN_CANVAS_CHROME: string = `
  [${DASHBOARD_DESIGN_CANVAS_DEVICE}] { flex: 1 0 auto; display: flex; flex-direction: column; box-sizing: border-box; width: 100%; max-width: var(${DASHBOARD_DESIGN_CANVAS_WIDTH_VARIABLE}, none); margin: 0 auto; position: relative; overflow-x: auto; overflow-y: hidden; container: ${DASHBOARD_DESIGN_CANVAS_CONTAINER} / inline-size; zoom: var(${DASHBOARD_DESIGN_CANVAS_ZOOM_VARIABLE}, 1); }
  [${DASHBOARD_DESIGN_CANVAS_ROOT}] { flex: 1 0 auto; box-sizing: border-box; background: #ffffff; color: #000000; color-scheme: light; }
  [${DASHBOARD_DESIGN_CANVAS_ROOT}][${DASHBOARD_DESIGN_CANVAS_SCHEME}="${EMAIL_FRAME_SCHEMES.DARK}"] { background: ${DASHBOARD_DESIGN_CANVAS_DARK_PAPER}; color: ${DASHBOARD_DESIGN_CANVAS_DARK_INK}; color-scheme: dark; }
  [${DASHBOARD_DESIGN_CANVAS_BLANK}] { background: #f4f4f5; outline: 1px dashed #d4d4d8; outline-offset: -1px; }
  [${DASHBOARD_DESIGN_BLOCK_MARK}] { outline-offset: -1px; cursor: pointer; }
  [${DASHBOARD_DESIGN_BLOCK_MARK}]:hover:not(:has([${DASHBOARD_DESIGN_BLOCK_MARK}]:hover)) { outline: 1px solid rgba(24, 24, 27, .45); }
  [${DASHBOARD_DESIGN_CANVAS_SELECTED}] { outline: 2px solid #18181b !important; box-shadow: 0 0 0 3px rgba(255, 255, 255, .8); }
  [${DASHBOARD_DESIGN_CANVAS_EDITING}] { outline: 2px solid #18181b !important; box-shadow: 0 0 0 5px rgba(24, 24, 27, .12); cursor: text; white-space-collapse: preserve !important; overflow-wrap: inherit; line-break: inherit; }
  [${DASHBOARD_DESIGN_CANVAS_DRAGGING}] { opacity: .4; }
  [${DASHBOARD_DESIGN_CANVAS_GHOST}] { display: flow-root; pointer-events: none; border-radius: 4px; background: rgba(24, 24, 27, .04); outline: 1px dashed rgba(24, 24, 27, .6); outline-offset: -1px; }
  [${DASHBOARD_DESIGN_CANVAS_GHOST}] > * { opacity: .4; filter: grayscale(1); }
  [${DASHBOARD_DESIGN_CANVAS_GHOST_KIND}] { margin: 4px 0; padding: 10px 12px; border-radius: 4px; background: #f4f4f5; color: #71717a; font-family: system-ui, sans-serif; font-size: 12px; font-weight: 500; line-height: 16px; text-align: center; }
  [${DASHBOARD_DESIGN_VARIABLE_MARK}] { border-radius: 3px; padding: 0 2px; box-decoration-break: clone; -webkit-box-decoration-break: clone; background: rgba(24, 24, 27, .06); box-shadow: inset 0 0 0 1px rgba(24, 24, 27, .22); }
  [${DASHBOARD_DESIGN_CANVAS_MISSING}] { box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-height: 96px; max-width: 100%; padding: 12px; background: #f4f4f5; color: #71717a; outline: 1px dashed #d4d4d8; outline-offset: -1px; font-family: system-ui, sans-serif; font-size: 12px; font-weight: 500; line-height: 16px; text-align: center; overflow: hidden; }
`

export const DASHBOARD_DESIGN_CANVAS_PREVIEW_ID: string = '__drop-preview'

export const DASHBOARD_DESIGN_CANVAS_NO_DROP: DashboardDesignCanvasDrop = {
  body: null,
  landing: null,
  id: null,
  refused: false,
}

export const DASHBOARD_DESIGN_CANVAS_REFUSED_DROP: DashboardDesignCanvasDrop = {
  body: null,
  landing: null,
  id: null,
  refused: true,
}

export const DASHBOARD_DESIGN_CANVAS_GHOST_BLOCKED_PARENTS: string[] = [
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
]

export const DASHBOARD_DESIGN_CANVAS_GHOST_UNCLONABLE_TAGS: string[] = ['TD', 'TH', 'TR']

export const DASHBOARD_DESIGN_CANVAS_GHOST_STRIPPED: string[] = [
  'id',
  'draggable',
  'contenteditable',
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_VARIABLE_MARK,
]

export const DASHBOARD_DESIGN_CANVAS_CELL_TAG: string = 'TD'

export const DASHBOARD_DESIGN_CANVAS_MIRRORED_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.TEXT,
  DASHBOARD_DESIGN_KINDS.HEADING,
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.LINK,
  DASHBOARD_DESIGN_KINDS.CODE_INLINE,
]

export const DASHBOARD_DESIGN_CANVAS_PLAIN_TEXT: string = 'plaintext-only'

export const DASHBOARD_DESIGN_CANVAS_CARRIAGE_RETURNS: RegExp = /\r\n?/g

export const DASHBOARD_DESIGN_CANVAS_TOKEN_START: number = 2

export const DASHBOARD_DESIGN_CANVAS_TOKEN_END: number = -2

export const DASHBOARD_DESIGN_CANVAS_INSIDE_FROM: number = 0.25

export const DASHBOARD_DESIGN_CANVAS_EDGE: number = 16

export const DASHBOARD_DESIGN_CANVAS_HALF: number = 0.5

export const DASHBOARD_DESIGN_CANVAS_BLOCKED_TAGS: string[] = [
  'SCRIPT',
  'IFRAME',
  'FRAME',
  'FRAMESET',
  'OBJECT',
  'EMBED',
  'APPLET',
  'PORTAL',
  'LINK',
  'META',
  'BASE',
  'TITLE',
  'NOSCRIPT',
  'TEMPLATE',
  'AUDIO',
  'VIDEO',
  'FOREIGNOBJECT',
  'SLOT',
]

export const DASHBOARD_DESIGN_CANVAS_ANIMATION_TAGS: string[] = [
  'ANIMATE',
  'SET',
  'ANIMATETRANSFORM',
  'ANIMATEMOTION',
  'DISCARD',
]

export const DASHBOARD_DESIGN_CANVAS_ANIMATION_TARGET: string = 'attributeName'

export const DASHBOARD_DESIGN_CANVAS_ANIMATION_UNSAFE: RegExp = /(?:^|:)href$|^on/i

export const DASHBOARD_DESIGN_CANVAS_HANDLER_PREFIX: string = 'on'

export const DASHBOARD_DESIGN_CANVAS_DROPPED_ATTRIBUTES: string[] = [
  'srcdoc',
  'autofocus',
  'contenteditable',
  'ping',
  'popover',
  'popovertarget',
  'popovertargetaction',
  'command',
  'commandfor',
  'interestfor',
  'accesskey',
  'form',
  'formaction',
  'formmethod',
  'formtarget',
  'nonce',
  'part',
  'exportparts',
  'slot',
]

export const DASHBOARD_DESIGN_CANVAS_URL_ATTRIBUTES: string[] = [
  'href',
  'src',
  'xlink:href',
  'action',
  'poster',
  'background',
  'data',
  'cite',
  'longdesc',
  'lowsrc',
  'dynsrc',
  'codebase',
  'manifest',
  'icon',
  'usemap',
]

export const DASHBOARD_DESIGN_CANVAS_URL_LIST_ATTRIBUTES: string[] = ['srcset', 'imagesrcset']

export const DASHBOARD_DESIGN_CANVAS_URL_LIST_GAP: RegExp = /[\s,]+/

export const DASHBOARD_DESIGN_CANVAS_FORM_KEPT: string[] = [
  'class',
  'style',
  'id',
  'dir',
  'lang',
  'align',
  DASHBOARD_DESIGN_BLOCK_MARK,
]

export const DASHBOARD_DESIGN_CANVAS_RAW_STRIPPED: string[] = [
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_VARIABLE_MARK,
  DASHBOARD_DESIGN_PAGE_MARK,
  DASHBOARD_DESIGN_RAW_MARK,
  'draggable',
  'inert',
]

export const DASHBOARD_DESIGN_CANVAS_FOCUSABLE: string =
  'a, area, button, input, select, textarea, summary, [tabindex]'

export const DASHBOARD_DESIGN_CANVAS_UNFOCUSED: string = '-1'

export const DASHBOARD_DESIGN_CANVAS_BLANK_IMAGE: string =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

export const DASHBOARD_DESIGN_CANVAS_PICTURE_TAG: string = 'PICTURE'

export const DASHBOARD_DESIGN_CANVAS_HOST_RULE: RegExp = /:(?:host|scope)\b|::?slotted\b|::?part\b/i

export const DASHBOARD_DESIGN_CANVAS_GROUP_RULES: string[] = [
  'CSSSupportsRule',
  'CSSContainerRule',
  'CSSLayerBlockRule',
]

export const DASHBOARD_DESIGN_CANVAS_GROUP_PRELUDE: RegExp =
  /^@(?:supports|container|layer)\b[\w\s()<>=:.,%#+/-]*$/

export const DASHBOARD_DESIGN_CANVAS_SHEET_READINGS: number = 4

export const DASHBOARD_DESIGN_CANVAS_NAMING_SELECTOR: string =
  'img[name], embed, iframe, object, applet'

export const DASHBOARD_DESIGN_CANVAS_MEDIA_AND: string = ' and '

export const DASHBOARD_DESIGN_CANVAS_MEDIA_TYPE: RegExp = /^(?:only\s+)?(?:screen|all)$/i

export const DASHBOARD_DESIGN_CANVAS_WIDTH_FEATURE: RegExp =
  /^\(\s*(?:(?:min-|max-)?(?:device-)?width\s*(?::|[<>]=?)\s*[^()]+|[^()]+[<>]=?\s*(?:device-)?width(?:\s*[<>]=?\s*[^()]+)?)\)$/i

export const DASHBOARD_DESIGN_CANVAS_DEVICE_WIDTH: RegExp = /device-width/gi

export const DASHBOARD_DESIGN_CANVAS_WIDTH: string = 'width'

export const DASHBOARD_DESIGN_CANVAS_MEDIA_ALL: string = 'all'

export const DASHBOARD_DESIGN_CANVAS_FAMILY_QUOTES: RegExp = /['"]/g

export const DASHBOARD_DESIGN_CANVAS_FAMILY_GAP: string = ','

export const DASHBOARD_DESIGN_CANVAS_FAMILY: string = 'font-family'

export const DASHBOARD_DESIGN_CANVAS_SPACE_CODE: number = 32

export const DASHBOARD_DESIGN_CANVAS_SCRIPT_URL: RegExp = /^(?:javascript|vbscript):/i

export const DASHBOARD_DESIGN_CANVAS_DATA_URL: RegExp = /^data:/i

export const DASHBOARD_DESIGN_CANVAS_IMAGE_DATA_URL: RegExp = /^data:image\//i

export const DASHBOARD_DESIGN_CANVAS_NUMBER: RegExp = /^\d+(?:\.\d+)?$/

export const DASHBOARD_DESIGN_CANVAS_TOOLBAR_HEIGHT: number = 28

export const DASHBOARD_DESIGN_CANVAS_CLASS: string =
  'relative h-full min-h-0 w-full min-w-0 [--design-canvas-accent:#18181b] focus:outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

export const DASHBOARD_DESIGN_CANVAS_SCROLLER_CLASS: string =
  'h-full w-full overflow-x-auto transition-opacity duration-150 data-[stale]:opacity-60 data-[stale]:delay-300'

export const DASHBOARD_DESIGN_CANVAS_PAPER: string = '#ffffff'

export const DASHBOARD_DESIGN_CANVAS_FONTS_MARK: string = 'data-design-canvas-fonts'

export const DASHBOARD_DESIGN_CANVAS_HOST_CLASS: string =
  'flex min-h-full w-full flex-col text-black contain-paint [color-scheme:light]'

export const DASHBOARD_DESIGN_CANVAS_EMPTY_CLASS: string =
  'pointer-events-none absolute inset-0 flex items-center justify-center text-zinc-900 [color-scheme:light] [&_h3]:text-zinc-900 [&_p]:text-zinc-500 [&_span]:bg-zinc-100'

export const DASHBOARD_DESIGN_CANVAS_TOOLBAR_CLASS: string =
  'bg-popover text-popover-foreground absolute z-10 flex select-none items-center gap-px rounded-full border p-px shadow-sm transition-hover'

export const DASHBOARD_DESIGN_CANVAS_TOOLBAR_HIDDEN_CLASS: string = 'pointer-events-none opacity-0'

export const DASHBOARD_DESIGN_CANVAS_BUTTON_CLASS: string =
  'shrink-0 hover:bg-(--glass-fill) data-[state=open]:bg-(--glass-fill) data-[state=open]:text-foreground [&_svg]:size-3.5'

export const DASHBOARD_DESIGN_CANVAS_HANDLE_CLASS: string =
  'w-5 cursor-grab active:cursor-grabbing'

export const DASHBOARD_DESIGN_CANVAS_NAME_CLASS: string =
  'text-foreground min-w-0 gap-1 px-1.5 [&_svg]:text-muted-foreground'

export const DASHBOARD_DESIGN_CANVAS_HINT_LABEL_CLASS: string =
  'absolute whitespace-nowrap rounded-full bg-(--design-canvas-accent) px-1.5 py-0.5 text-[10px] font-medium leading-none text-white'

export const DASHBOARD_DESIGN_CANVAS_LINE_CLASS: string =
  'pointer-events-none absolute h-0.5 rounded-full bg-(--design-canvas-accent)'

export const DASHBOARD_DESIGN_CANVAS_LINE_DOT_CLASS: string =
  'absolute -left-1 -top-[3px] size-2 rounded-full border-2 border-(--design-canvas-accent) bg-white'

export const DASHBOARD_DESIGN_CANVAS_RING_CLASS: string =
  'pointer-events-none absolute rounded-sm ring-2 ring-(--design-canvas-accent)'

export const DASHBOARD_DESIGN_CANVAS_LABEL = (): string => m['dashboard.designCanvas.label']()

export const DASHBOARD_DESIGN_CANVAS_EMPTY = (): string => m['dashboard.designCanvas.empty']()

export const DASHBOARD_DESIGN_CANVAS_EMPTY_HINT = (): string =>
  m['dashboard.designCanvas.emptyHint']()

export const DASHBOARD_DESIGN_CANVAS_IMAGE = (): string => m['dashboard.designCanvas.image']()

export const DASHBOARD_DESIGN_CANVAS_ABOVE = (): string => m['dashboard.designCanvas.above']()

export const DASHBOARD_DESIGN_CANVAS_BELOW = (): string => m['dashboard.designCanvas.below']()

export const DASHBOARD_DESIGN_CANVAS_REFUSED = (): string => m['dashboard.designCanvas.refused']()

export const DASHBOARD_DESIGN_CANVAS_COLUMN_RULE = (): string =>
  m['dashboard.designCanvas.columnRule']()

export const DASHBOARD_DESIGN_CANVAS_ROW_RULE = (): string => m['dashboard.designCanvas.rowRule']()

export const DASHBOARD_DESIGN_CANVAS_HANDLE = (): string => m['dashboard.designCanvas.handle']()

export const DASHBOARD_DESIGN_CANVAS_MORE = (): string => m['dashboard.designCanvas.more']()

export const DASHBOARD_DESIGN_CANVAS_DUPLICATE = (): string =>
  m['dashboard.designCanvas.duplicate']()

export const DASHBOARD_DESIGN_CANVAS_MOVE_UP = (): string => m['dashboard.designCanvas.moveUp']()

export const DASHBOARD_DESIGN_CANVAS_MOVE_DOWN = (): string =>
  m['dashboard.designCanvas.moveDown']()

export const DASHBOARD_DESIGN_CANVAS_PARENT = (): string => m['dashboard.designCanvas.parent']()

export const DASHBOARD_DESIGN_CANVAS_REMOVE = (): string => m['dashboard.designCanvas.remove']()

export const DASHBOARD_DESIGN_CANVAS_DUPLICATE_KEYS: string[] = ['mod', 'd']

export const DASHBOARD_DESIGN_CANVAS_MOVE_UP_KEYS: string[] = ['alt', 'arrowup']

export const DASHBOARD_DESIGN_CANVAS_MOVE_DOWN_KEYS: string[] = ['alt', 'arrowdown']

export const DASHBOARD_DESIGN_CANVAS_PARENT_KEYS: string[] = ['esc']

export const DASHBOARD_DESIGN_CANVAS_REMOVE_KEYS: string[] = ['backspace']

export const designCanvasInside = (kind: DashboardDesignKind): string =>
  m['dashboard.designCanvas.designCanvasInside']({
    label: DASHBOARD_DESIGN_KIND_DETAILS[kind].label().toLowerCase(),
  })

export const DASHBOARD_DESIGN_CANVAS_FILES_PREFIX: string = fillPath(API_PATHS.DASHBOARD_FILE, {
  key: '',
})

export const DASHBOARD_DESIGN_CANVAS_FONTS_PREFIX: string = fillPath(APP_PATHS.HOSTED_FONT, {
  file: '',
})

export const DASHBOARD_DESIGN_CANVAS_INLINE_SCHEMES: RegExp = /^(?:data|blob):/i

export const DASHBOARD_DESIGN_CANVAS_CSS_TOKEN: RegExp =
  /\/\*[\s\S]*?(?:\*\/|$)|url\(\s*(?:"([^"\\\n\r\f]*)"|'([^'\\\n\r\f]*)'|([^\s"'()\\]*))\s*\)|"(?:[^"\\\n\r\f]|\\(?:\r\n|[\s\S]))*"?|'(?:[^'\\\n\r\f]|\\(?:\r\n|[\s\S]))*'?|(?:[-\w\u0080-\uffff]|\\(?:[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?|[^\n\r\f\da-f]))+\(/gi

export const DASHBOARD_DESIGN_CANVAS_CSS_ESCAPE: RegExp =
  /\\(?:([\da-f]{1,6})(?:\r\n|[ \t\n\r\f])?|([^\n\r\f\da-f]))/gi

export const DASHBOARD_DESIGN_CANVAS_CSS_LOADER: RegExp =
  /^(?:url|src|image|(?:-webkit-|-moz-)?image-set)\($/i

export const DASHBOARD_DESIGN_CANVAS_UNICODE_MAX: number = 0x10ffff

export const DASHBOARD_DESIGN_CANVAS_CSS_INSIDE: string = '#'

export const DASHBOARD_DESIGN_CANVAS_DROPPED_URL: string = 'none'

export const DASHBOARD_DESIGN_CANVAS_LINKED_ATTRIBUTES: string[] = ['background', 'poster']

export const DASHBOARD_DESIGN_CANVAS_SET_ATTRIBUTES: string[] = ['srcset', 'imagesrcset']

export const DASHBOARD_DESIGN_CANVAS_REFERENCE_ATTRIBUTES: string[] = ['href', 'xlink:href']

export const DASHBOARD_DESIGN_CANVAS_LINK_TAGS: string[] = ['A', 'AREA']

export const DASHBOARD_DESIGN_CANVAS_DRAWN_TAGS: string[] = ['IMAGE', 'FEIMAGE']

export const DASHBOARD_DESIGN_CANVAS_PAINT_ATTRIBUTES: string[] = [
  'fill',
  'stroke',
  'filter',
  'mask',
  'clip-path',
  'marker',
  'marker-start',
  'marker-mid',
  'marker-end',
  'cursor',
  'from',
  'to',
  'by',
  'values',
]

export const DASHBOARD_DESIGN_CANVAS_SRCSET_SPLIT: string = ','

export const DASHBOARD_DESIGN_CANVAS_SRCSET_GAP: RegExp = /\s+/

export const DASHBOARD_DESIGN_CANVAS_IMAGE_TAG: string = 'IMG'
