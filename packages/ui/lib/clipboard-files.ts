import {
  CLIPBOARD_FALLBACK_EXTENSION,
  CLIPBOARD_GENERIC_FILE_NAME,
  CLIPBOARD_ITEM_KINDS,
  CLIPBOARD_TYPE_EXTENSION,
  CLIPBOARD_TYPES,
} from '#ui/constants/clipboard'
import { FILE_KIND_PREFIXES } from '#ui/constants/files'
import { htmlCarriesText } from '#ui/lib/clipboard-html'
import { stampedFileName } from '#ui/lib/file-name'
import { m } from '@repo/messages/paraglide/messages'

const isImage = (file: File): boolean => file.type.startsWith(FILE_KIND_PREFIXES.IMAGE)

const extensionOf = (file: File, generic: RegExpMatchArray): string =>
  (
    generic[1] ??
    file.type.match(CLIPBOARD_TYPE_EXTENSION)?.[1] ??
    CLIPBOARD_FALLBACK_EXTENSION
  ).toLowerCase()

const named = (file: File, index: number, count: number): File => {
  const generic = file.name.trim().match(CLIPBOARD_GENERIC_FILE_NAME)
  if (!generic) return file
  const label = isImage(file) ? m['common.pasted.image']() : m['common.pasted.file']()
  const parts = count > 1 ? [label, String(index + 1)] : [label]
  return new File([file], stampedFileName(parts, extensionOf(file, generic)), {
    type: file.type,
    lastModified: file.lastModified,
  })
}

const filesOf = (data: DataTransfer): File[] => {
  const fromItems = Array.from(data.items).flatMap((item) => {
    if (item.kind !== CLIPBOARD_ITEM_KINDS.FILE) return []
    const file = item.getAsFile()
    return file ? [file] : []
  })
  return fromItems.length > 0 ? fromItems : Array.from(data.files)
}

export const pastedFiles = (data: DataTransfer | null): File[] => {
  if (!data) return []
  const files = filesOf(data)
  if (!files.length) return []
  const pictureOfText =
    files.every(isImage) && htmlCarriesText(data.getData(CLIPBOARD_TYPES.TEXT_HTML))
  return pictureOfText ? [] : files.map((file, index) => named(file, index, files.length))
}
