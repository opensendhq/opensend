import type { ClipboardItemKinds, ClipboardTypes } from '#ui/types/interfaces/clipboard'

export const CLIPBOARD_TYPES: ClipboardTypes = {
  TEXT_HTML: 'text/html',
  TEXT_PLAIN: 'text/plain',
}

export const CLIPBOARD_ITEM_KINDS: ClipboardItemKinds = {
  FILE: 'file',
  STRING: 'string',
}

export const CLIPBOARD_GENERIC_FILE_NAME: RegExp = /^(?:image)?(?:\.([a-z0-9]+))?$/i

export const CLIPBOARD_TYPE_EXTENSION: RegExp = /^(?!application\/octet-stream)[a-z]+\/([a-z0-9]+)/i

export const CLIPBOARD_FALLBACK_EXTENSION: string = 'bin'

export const CLIPBOARD_DROPPED_ELEMENTS: string = 'script,style,meta,link,title,head'

export const CLIPBOARD_FRAGMENT_START: string = '<!--StartFragment-->'

export const CLIPBOARD_FRAGMENT_END: string = '<!--EndFragment-->'
