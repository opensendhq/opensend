import { FigmaLogo, FileDoc, FileImage, FilePdf, FileText } from '@phosphor-icons/react'
import type { EmailFrameScheme, EmailPreviewDevice, FileIconName } from '#ui/types/types/mail'
import type {
  EmailFrameSchemes,
  EmailPreviewDevices,
  FileIconNames,
} from '#ui/types/interfaces/mail'
import type { Icon } from '@phosphor-icons/react'

export const FILE_ICON_NAMES: FileIconNames = {
  FIGMA_LOGO: 'FigmaLogo',
  FILE_DOC: 'FileDoc',
  FILE_IMAGE: 'FileImage',
  FILE_PDF: 'FilePdf',
  FILE_TEXT: 'FileText',
}

export const FILE_ICON_COMPONENTS: Record<FileIconName, Icon> = {
  FigmaLogo,
  FileDoc,
  FileImage,
  FilePdf,
  FileText,
}

export const FILE_ICONS: Record<string, FileIconName> = {
  pdf: 'FilePdf',
  jpg: 'FileImage',
  jpeg: 'FileImage',
  png: 'FileImage',
  gif: 'FileImage',
  webp: 'FileImage',
  docx: 'FileDoc',
  fig: 'FigmaLogo',
}

export const EMAIL_FRAME_SANDBOX: string = 'allow-same-origin'

export const EMAIL_FRAME_POLICY: string =
  "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'"

export const EMAIL_FRAME_IMAGE_SOURCES: string = 'img-src data:'

export const EMAIL_FRAME_CID: RegExp = /^cid:/i

export const EMAIL_FRAME_IMAGE_ATTRIBUTES: string[] = ['src', 'background']

export const EMAIL_FRAME_IMAGE_PROTOCOLS: string[] = ['https:', 'http:']

export const EMAIL_FRAME_SOURCE_UNSAFE: RegExp = /[\s;,'"]/

export const EMAIL_FRAME_DROPPED_TAGS: string =
  'script,iframe,frame,frameset,object,embed,applet,base,link,meta,portal,template,set,animate'

export const EMAIL_FRAME_READINGS: number = 6

export const EMAIL_FRAME_FIRST_BREAK_TAGS: string = 'pre,textarea,listing'

export const EMAIL_FRAME_LINE_BREAK: string = '\n'

export const EMAIL_FRAME_LINK_ATTRIBUTES: string[] = ['href', 'xlink:href']

export const EMAIL_FRAME_LINK_TAGS: string[] = ['a', 'area']

export const EMAIL_FRAME_DRAWN_IMAGE_TAGS: string[] = ['image', 'feImage']

export const EMAIL_FRAME_URL_ATTRIBUTES: string[] = [
  'src',
  'srcset',
  'background',
  'poster',
  'data',
  'action',
  'formaction',
  'ping',
  'lowsrc',
  'dynsrc',
  'longdesc',
  'manifest',
  'codebase',
  'attributionsrc',
]

export const EMAIL_FRAME_EVENT_PREFIX: string = 'on'

export const EMAIL_FRAME_INLINE_DATA: string = 'data:'

export const EMAIL_FRAME_FRAGMENT: string = '#'

export const EMAIL_FRAME_LINK_MARK: string = 'data-link'

export const EMAIL_FRAME_STYLE: string =
  'html,body{margin:0}body{padding:16px;color:#111827;background:#ffffff;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;overflow-wrap:anywhere}img{max-width:100%}a[data-link]{text-decoration:underline;cursor:help}'

export const EMAIL_FRAME_DOCTYPE: string = '<!doctype html>'

export const EMAIL_FRAME_MIN_HEIGHT: number = 160

export const EMAIL_FRAME_MAX_HEIGHT: number = 960

export const EMAIL_FRAME_CLASS: string = 'block w-full border-0 bg-white'

export const EMAIL_FRAME_SCHEMES: EmailFrameSchemes = {
  LIGHT: 'light',
  DARK: 'dark',
}

export const EMAIL_FRAME_SCHEME_FEATURE: RegExp =
  /\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)/gi

export const EMAIL_FRAME_FEATURE_ALWAYS: string = '(min-width:0px)'

export const EMAIL_FRAME_FEATURE_NEVER: string = '(max-width:0px)'

export const EMAIL_FRAME_SCHEME_META: string =
  'meta[name="color-scheme" i],meta[name="supported-color-schemes" i]'

export const EMAIL_FRAME_SCHEME_DARK: RegExp = /\bdark\b/i

export const EMAIL_FRAME_SCHEME_DECLARATION: RegExp =
  /(?:^|[^-\w])(?:supported-color-schemes|color-scheme)\s*:[^;:}]*\bdark\b/i

export const EMAIL_FRAME_COLOR_DECLARATION: RegExp =
  /(?:^|[^-\w])(?:background(?:-color|-image)?|color)\s*:/i

export const EMAIL_FRAME_COLOR_ATTRIBUTES: string =
  '[bgcolor],[background],[text],[link],font[color]'

export const EMAIL_FRAME_SCHEME_STYLES: Record<EmailFrameScheme, string> = {
  [EMAIL_FRAME_SCHEMES.LIGHT]: ':root{color-scheme:light!important}',
  [EMAIL_FRAME_SCHEMES.DARK]:
    ':root{color-scheme:dark!important}body{color:#edeef0;background:#0a0a0b}',
}

export const EMAIL_FRAME_PENDING_CLASS: string = 'invisible'

export const EMAIL_PREVIEW_DEVICES: EmailPreviewDevices = {
  DESKTOP: 'desktop',
  PHONE: 'phone',
}

export const EMAIL_PREVIEW_CLASS: string =
  'bg-background h-full min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6'

export const EMAIL_PREVIEW_SHEET_CLASS: string =
  'bg-card mx-auto w-full overflow-hidden rounded-xl border transition-[max-width] duration-200 ease-out motion-reduce:transition-none'

export const EMAIL_PREVIEW_WIDTH_CLASSES: Record<EmailPreviewDevice, string> = {
  [EMAIL_PREVIEW_DEVICES.DESKTOP]: 'max-w-[680px]',
  [EMAIL_PREVIEW_DEVICES.PHONE]: 'max-w-[390px]',
}

export const EMAIL_PREVIEW_HEAD_CLASS: string = 'flex min-w-0 flex-col gap-0.5 border-b px-4 py-3'

export const EMAIL_PREVIEW_TEXT_CLASS: string =
  'text-foreground m-0 whitespace-pre-wrap break-words px-4 py-4 font-sans text-sm leading-6'

export const EMAIL_PREVIEW_BOARD_CLASS: string =
  'bg-background flex h-full min-h-0 min-w-0 flex-col has-[[data-board-frames]:focus-visible]:outline-2 has-[[data-board-frames]:focus-visible]:-outline-offset-2 has-[[data-board-frames]:focus-visible]:outline-solid has-[[data-board-frames]:focus-visible]:outline-ring'

export const EMAIL_PREVIEW_BOARD_ROW_CLASS: string = 'flex min-h-0 flex-1 flex-col'

export const EMAIL_PREVIEW_BOARD_TRACK_CLASS: string =
  'flex min-h-0 w-max min-w-full flex-1 flex-col'

export const EMAIL_PREVIEW_BOARD_LABELS_CLASS: string =
  'flex shrink-0 justify-center gap-4 px-4 pb-2 pt-4 sm:gap-6 sm:px-6'

export const EMAIL_PREVIEW_BOARD_FRAMES_CLASS: string =
  'min-h-0 flex-1 overscroll-x-auto outline-none'

export const EMAIL_PREVIEW_BOARD_SHEETS_CLASS: string =
  'flex items-start justify-center gap-4 px-4 pb-4 sm:gap-6 sm:px-6 sm:pb-6'

export const EMAIL_PREVIEW_BOARD_WIDTH_CLASSES: Record<EmailPreviewDevice, string> = {
  [EMAIL_PREVIEW_DEVICES.DESKTOP]: 'w-[680px]',
  [EMAIL_PREVIEW_DEVICES.PHONE]: 'w-[390px]',
}

export const EMAIL_PREVIEW_BOARD_LABEL_WIDTH_CLASSES: Record<EmailPreviewDevice, string> = {
  [EMAIL_PREVIEW_DEVICES.DESKTOP]: 'w-[calc(680px*var(--board-zoom,1))]',
  [EMAIL_PREVIEW_DEVICES.PHONE]: 'w-[calc(390px*var(--board-zoom,1))]',
}

export const EMAIL_PREVIEW_BOARD_ZOOM_VARIABLE: string = '--board-zoom'

export const EMAIL_PREVIEW_BOARD_FIT_WIDTH: number = 680

export const EMAIL_PREVIEW_BOARD_PEEK_PX: number = 28

export const EMAIL_PREVIEW_BOARD_MIN_ZOOM: number = 0.75

export const EMAIL_PREVIEW_BOARD_LABEL_CLASS: string =
  'text-muted-foreground data-[active]:text-foreground flex h-5 shrink-0 items-center gap-3 text-caption font-medium transition-hover'

export const EMAIL_PREVIEW_BOARD_MARK_CLASS: string = 'flex items-center gap-1.5'

export const EMAIL_PREVIEW_BOARD_ICON_CLASS: string = 'size-3.5 shrink-0'

export const EMAIL_PREVIEW_BOARD_SHEET_CLASS: string = 'mx-0 shrink-0 [zoom:var(--board-zoom,1)]'

export const EMAIL_PREVIEW_BOARD_SHEET_CLASSES: Record<EmailFrameScheme, string> = {
  [EMAIL_FRAME_SCHEMES.LIGHT]:
    '[--card:#ffffff] [--foreground:#1c2024] [--muted-foreground:#52565e] [--border:#1c202421]',
  [EMAIL_FRAME_SCHEMES.DARK]:
    '[--card:#0a0a0b] [--foreground:#edeef0] [--muted-foreground:#b0b4ba] [--border:#edeef024]',
}

export const EMAIL_PREVIEW_BOARD_NOTE_CLASS: string =
  'text-muted-foreground text-caption shrink-0 px-4 pb-3 pt-2 sm:px-6'

export const EMAIL_PREVIEW_BOARD_VIEW_SELECTOR: string = '[data-board-view]'

export const EMAIL_PREVIEW_BOARD_SETTLE_MS: number = 160
