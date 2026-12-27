import {
  DASHBOARD_ASK_EXTENSION_MARK,
  DASHBOARD_ASK_FILE_EXTENSIONS,
  DASHBOARD_ASK_FILE_KIND_OF,
  DASHBOARD_ASK_FILE_MAX_BYTES,
  DASHBOARD_ASK_FILE_TYPE_NAMES,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MAX_BYTES,
  dashboardAskFileType,
} from '@repo/api/constants/dashboard-ask-files'
import {
  DASHBOARD_ASK_ACCEPT_JOIN,
  DASHBOARD_ASK_FILES_HEAVY,
  DASHBOARD_ASK_FILES_MANY,
  dashboardAskFileOver,
  dashboardAskFileUnread,
} from '@/constants/dashboard-ask-file-copy'
import type {
  DashboardAskAttached,
  DashboardAskFilesChecked,
} from '@/types/interfaces/design-system-ask'
import type { DashboardAskFileNote } from '@repo/api/types/interfaces/dashboard-ask'
import type { AskAttachment } from '@repo/ui/types/interfaces/ask'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { formatBytes } from '@repo/ui/lib/files'

export const askFileAccept = (): string =>
  [
    ...Object.keys(DASHBOARD_ASK_FILE_TYPE_NAMES),
    ...Object.keys(DASHBOARD_ASK_FILE_EXTENSIONS).map(
      (extension) => `${DASHBOARD_ASK_EXTENSION_MARK}${extension}`,
    ),
  ].join(DASHBOARD_ASK_ACCEPT_JOIN)

const idOf = (file: File): string => `${file.name}-${file.size}-${file.lastModified}`

export const askFilesChecked = (
  files: File[],
  held: DashboardAskAttached[],
): DashboardAskFilesChecked => {
  const taken: File[] = []
  const refused: string[] = []
  let weight = held.reduce((sum, file) => sum + file.size, 0)
  for (const file of files) {
    const id = idOf(file)
    if (held.some((kept) => kept.id === id) || taken.some((kept) => idOf(kept) === id)) continue
    const type = dashboardAskFileType(file.type, file.name)
    if (!type) {
      refused.push(dashboardAskFileUnread(file.name))
      continue
    }
    const kind = DASHBOARD_ASK_FILE_KIND_OF[type]
    if (file.size > DASHBOARD_ASK_FILE_MAX_BYTES[kind]) {
      refused.push(dashboardAskFileOver(file.name, kind))
      continue
    }
    if (held.length + taken.length >= DASHBOARD_ASK_FILES_MAX) {
      refused.push(DASHBOARD_ASK_FILES_MANY())
      continue
    }
    if (weight + file.size > DASHBOARD_ASK_FILES_MAX_BYTES) {
      refused.push(DASHBOARD_ASK_FILES_HEAVY())
      continue
    }
    weight += file.size
    taken.push(file)
  }
  return { taken, refused: [...new Set(refused)] }
}

export const askFileRead = async (file: File): Promise<DashboardAskAttached | null> => {
  try {
    return {
      id: idOf(file),
      name: file.name,
      type: file.type,
      size: file.size,
      content: dashboardBase64(new Uint8Array(await file.arrayBuffer())),
    }
  } catch {
    return null
  }
}

export const askAttachmentsOf = (
  files: DashboardAskFileNote[] | undefined,
  owner: string,
): AskAttachment[] | undefined =>
  files?.map((file, index) => ({
    id: `${owner}-${index}`,
    name: file.name,
    detail: formatBytes(file.size),
  }))
