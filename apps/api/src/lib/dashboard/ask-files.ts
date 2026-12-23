import {
  DASHBOARD_ASK_FILE_CONTENT_MAX,
  DASHBOARD_ASK_FILE_HIDDEN,
  DASHBOARD_ASK_FILE_KIND_OF,
  DASHBOARD_ASK_FILE_KINDS,
  DASHBOARD_ASK_FILE_MAX_BYTES,
  DASHBOARD_ASK_FILE_NAME_MAX,
  DASHBOARD_ASK_FILE_SHOWN_MAX,
  DASHBOARD_ASK_FILE_TYPE_MAX,
  DASHBOARD_ASK_FILES_MAX_BYTES,
  DASHBOARD_ASK_IMAGE_MODELS,
  DASHBOARD_ASK_LINE_BREAK,
  DASHBOARD_ASK_TEXT_DECODING,
  DASHBOARD_ASK_TEXT_ENCODING,
  dashboardAskFileCut,
  dashboardAskFileEnd,
  dashboardAskFileHead,
  dashboardAskFileImage,
  dashboardAskFileLarger,
  dashboardAskFileNotRead,
  dashboardAskFileType,
  dashboardAskFileBlank,
  dashboardAskFileUnopened,
  dashboardAskImageHead,
  DASHBOARD_ASK_DOCUMENT_MARKS,
  DASHBOARD_ASK_FILE_TYPES,
} from '#api/constants/dashboard-ask-files'
import {
  DASHBOARD_ATTACHMENT_NAME,
  DASHBOARD_BASE64,
  DASHBOARD_BASE64_BYTES,
  DASHBOARD_BASE64_GROUP,
  DASHBOARD_BASE64_PAD,
} from '#api/constants/dashboard-emails'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { textWithoutSecrets } from '#api/lib/dashboard/ask-secrets'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { imageKindOf } from '#api/lib/dashboard/image-download'
import { binaryOf, bytesOf } from '#api/lib/dashboard/image-upload'
import type { DashboardAskFile, DashboardAskFileChecked } from '#api/types/interfaces/dashboard-ask'
import type { DashboardHostReads } from '#api/types/types/dashboard-host'
import type {
  DashboardAskFileType,
  DashboardAskModel,
  DashboardAskPart,
} from '#api/types/types/dashboard-ask'
import { z } from 'zod'

export const askFileInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_ASK_FILE_NAME_MAX)
    .regex(DASHBOARD_ATTACHMENT_NAME)
    .describe('The name of the file, such as `contacts.csv`. The model is shown it.'),
  type: z
    .string()
    .trim()
    .max(DASHBOARD_ASK_FILE_TYPE_MAX)
    .optional()
    .describe(
      'The media type of the file, such as `text/csv` or `image/png`. Without it, or when it is not a type the assistant reads, the type is taken from the end of the name.',
    ),
  content: z
    .string()
    .max(DASHBOARD_ASK_FILE_CONTENT_MAX)
    .regex(DASHBOARD_BASE64)
    .describe('The file, encoded as Base64.'),
})

const decodedSize = (content: string): number => {
  const padding = content.endsWith(`${DASHBOARD_BASE64_PAD}${DASHBOARD_BASE64_PAD}`)
    ? 2
    : content.endsWith(DASHBOARD_BASE64_PAD)
      ? 1
      : 0
  return Math.max(
    0,
    Math.floor((content.length / DASHBOARD_BASE64_GROUP) * DASHBOARD_BASE64_BYTES) - padding,
  )
}

export const askModelSeesImages = (model: DashboardAskModel): boolean => {
  const name = typeof model === 'string' ? model : model.modelId
  return DASHBOARD_ASK_IMAGE_MODELS.some((start) => name.startsWith(start))
}

const typeOf = (file: DashboardAskFile): DashboardAskFileType => {
  const type = dashboardAskFileType(file.type ?? '', file.name)
  if (!type) {
    throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE, dashboardAskFileNotRead(file.name))
  }
  return type
}

const bytesIn = (file: DashboardAskFile): Uint8Array => {
  const binary = binaryOf(file.content)
  if (binary === null) {
    throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE, dashboardAskFileNotRead(file.name))
  }
  return bytesOf(binary)
}

const textOf = (file: DashboardAskFile): string => {
  try {
    return new TextDecoder(DASHBOARD_ASK_TEXT_ENCODING, DASHBOARD_ASK_TEXT_DECODING).decode(
      bytesIn(file),
    )
  } catch {
    throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE, dashboardAskFileNotRead(file.name))
  }
}

const textPartsOf = (
  file: DashboardAskFile,
  type: DashboardAskFileType,
  bytes: number,
  read: string = textOf(file),
  masked: DashboardAskFileType = type,
): DashboardAskPart[] => {
  const safe = textWithoutSecrets(read, masked)
  const cut = safe.text.length > DASHBOARD_ASK_FILE_SHOWN_MAX
  const text = [
    dashboardAskFileHead({ name: file.name, type, bytes }),
    cut ? safe.text.slice(0, DASHBOARD_ASK_FILE_SHOWN_MAX) : safe.text,
    cut ? dashboardAskFileCut(DASHBOARD_ASK_FILE_SHOWN_MAX, safe.text.length) : '',
    safe.hidden ? DASHBOARD_ASK_FILE_HIDDEN : '',
    dashboardAskFileEnd(file.name),
  ]
    .filter(Boolean)
    .join(DASHBOARD_ASK_LINE_BREAK)
  return [{ type: 'text', text }]
}

const imagePartsOf = (file: DashboardAskFile, bytes: number): DashboardAskPart[] => {
  const type = imageKindOf(bytesIn(file))
  if (!type) {
    throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE, dashboardAskFileNotRead(file.name))
  }
  return [
    { type: 'text', text: dashboardAskImageHead({ name: file.name, type, bytes }) },
    { type: 'file', mediaType: type, data: file.content, filename: file.name },
  ]
}

const documentPartsOf = async (
  { file, type, bytes }: DashboardAskFileChecked,
  reads: DashboardHostReads,
): Promise<DashboardAskPart[]> => {
  const read = await reads(type, bytesIn(file))
  if (read === null) {
    throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE, dashboardAskFileUnopened(file.name))
  }
  if (!read.replace(DASHBOARD_ASK_DOCUMENT_MARKS, '').trim()) {
    throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_UNREADABLE, dashboardAskFileBlank(file.name))
  }
  const shown = type === DASHBOARD_ASK_FILE_TYPES.XLSX ? DASHBOARD_ASK_FILE_TYPES.CSV : DASHBOARD_ASK_FILE_TYPES.PLAIN
  return textPartsOf(file, type, bytes, read, shown)
}

export const checkedAskFiles = (
  files: readonly DashboardAskFile[],
  model: DashboardAskModel,
): DashboardAskFileChecked[] => {
  const checked = files.map((file) => {
    const type = typeOf(file)
    const kind = DASHBOARD_ASK_FILE_KIND_OF[type]
    const bytes = decodedSize(file.content)
    if (bytes > DASHBOARD_ASK_FILE_MAX_BYTES[kind]) {
      throw refusedBecause(DASHBOARD_REFUSALS.ASK_FILE_LARGE, dashboardAskFileLarger(file.name))
    }
    if (kind === DASHBOARD_ASK_FILE_KINDS.IMAGE && !askModelSeesImages(model)) {
      throw refusedBecause(DASHBOARD_REFUSALS.ASK_IMAGE_UNSEEN, dashboardAskFileImage(file.name))
    }
    return { file, type, kind, bytes }
  })
  const total = checked.reduce((sum, entry) => sum + entry.bytes, 0)
  if (total > DASHBOARD_ASK_FILES_MAX_BYTES) throw refused(DASHBOARD_REFUSALS.ASK_FILES_LARGE)
  return checked
}

export const askFilePartsOf = async (
  files: readonly DashboardAskFileChecked[],
  reads: DashboardHostReads,
): Promise<DashboardAskPart[]> => {
  const parts = await Promise.all(
    files.map((entry) =>
      entry.kind === DASHBOARD_ASK_FILE_KINDS.IMAGE
        ? imagePartsOf(entry.file, entry.bytes)
        : entry.kind === DASHBOARD_ASK_FILE_KINDS.DOCUMENT
          ? documentPartsOf(entry, reads)
          : textPartsOf(entry.file, entry.type, entry.bytes),
    ),
  )
  return parts.flat()
}
