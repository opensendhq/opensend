import type { FileKindPrefixes } from '#ui/types/interfaces/files'
import { APP_NAME } from '@repo/api/constants/app-config'

export const FILE_SLUG_BREAKS: RegExp = /[^\p{L}\p{M}\p{N}]+/gu

export const FILE_SLUG_EDGES: RegExp = /^_+|_+$/g

export const FILE_NAME_FALLBACK: string = APP_NAME.normalize('NFC')
  .toLowerCase()
  .replace(FILE_SLUG_BREAKS, '_')
  .replace(FILE_SLUG_EDGES, '')

export const FILE_KIND_PREFIXES: FileKindPrefixes = {
  IMAGE: 'image/',
  APPLICATION_PDF: 'application/pdf',
  AUDIO: 'audio/',
  VIDEO: 'video/',
  TEXT: 'text/',
}
