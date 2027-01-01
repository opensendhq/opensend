import {
  DASHBOARD_LETTER_FILE_PROBLEMS,
  DASHBOARD_LETTER_FILE_TIMEOUT_MS,
  DASHBOARD_LETTER_NAME_ESCAPED,
  DASHBOARD_LETTER_NAME_QUOTED,
  DASHBOARD_LETTER_TYPE_SHAPE,
  DASHBOARD_LETTER_TYPE_TAIL,
} from '#api/constants/dashboard-letters'
import { base64Of } from '#api/lib/dashboard/base64'
import { bytesWithin } from '#api/lib/dashboard/bytes-within'
import { fileTypeOf } from '#api/lib/dashboard/file-types'
import type { DashboardEmailFile } from '#api/types/interfaces/dashboard'
import type {
  DashboardLetterAddress,
  DashboardLetterFile,
  DashboardLetterFilesRead,
} from '#api/types/interfaces/dashboard-letters'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'
import type { DashboardLetterFileProblem } from '#api/types/types/dashboard-letters'

const nameOf = (written: string): string =>
  DASHBOARD_LETTER_NAME_QUOTED.test(written)
    ? written.slice(1, -1).replace(DASHBOARD_LETTER_NAME_ESCAPED, '$1').trim()
    : written

export const letterAddressOf = (given: string): DashboardLetterAddress => {
  const text = given.trim()
  const open = text.lastIndexOf('<')
  if (open < 0 || !text.endsWith('>')) return { email: text }
  const name = nameOf(text.slice(0, open).trim())
  return { email: text.slice(open + 1, -1).trim(), ...(name ? { name } : {}) }
}

const fetched = async (
  download: DashboardFileFetch,
  url: string,
  room: number,
): Promise<Uint8Array | DashboardLetterFileProblem> => {
  const got = await download(url, DASHBOARD_LETTER_FILE_TIMEOUT_MS)
  if (!got.ok) return DASHBOARD_LETTER_FILE_PROBLEMS.UNREACHED
  try {
    return (await bytesWithin(got.body, room)) ?? DASHBOARD_LETTER_FILE_PROBLEMS.TOO_LARGE
  } catch {
    return DASHBOARD_LETTER_FILE_PROBLEMS.UNREACHED
  }
}

const typeOf = (given: string | undefined): string | null => {
  const type = (given ?? '').replace(DASHBOARD_LETTER_TYPE_TAIL, '').trim().toLowerCase()
  return DASHBOARD_LETTER_TYPE_SHAPE.test(type) ? type : null
}

export const letterFilesRead = async (
  files: DashboardEmailFile[],
  download: DashboardFileFetch,
  most: number,
): Promise<DashboardLetterFilesRead> => {
  const read: DashboardLetterFile[] = []
  let room = most
  for (const file of files) {
    const named = {
      filename: file.filename,
      contentType: typeOf(file.contentType) ?? fileTypeOf(file.filename),
      contentId: file.contentId ?? null,
    }
    if (!file.path) {
      read.push({ ...named, content: file.content ?? '' })
      continue
    }
    const bytes = await fetched(download, file.path, room)
    if (typeof bytes === 'string') return { files: [], problem: bytes }
    room -= bytes.byteLength
    read.push({ ...named, content: base64Of(bytes) })
  }
  return { files: read, problem: null }
}
