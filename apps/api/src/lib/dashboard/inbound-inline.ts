import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_BASE64 } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_INBOUND_FILE_CAUSES,
  DASHBOARD_INBOUND_FILE_STATES,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '#api/constants/dashboard-platform'
import {
  inboundDueOf,
  inboundFileIdOf,
  inboundFileKeyOf,
  inboundFilesOf,
  inboundFilesSettled,
  inboundMediaTypeOf,
  inboundNotKept,
} from '#api/lib/dashboard/inbound-files'
import { storageKept, storageRoomOf } from '#api/lib/dashboard/storage'
import { createLog } from '#api/lib/log'
import type {
  DashboardInboundRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardInboundFile } from '#api/types/interfaces/dashboard-inbound'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

const log = createLog(DASHBOARD_LOG_SCOPE)

const decoded = (content: string): DashboardBytes | null => {
  if (!DASHBOARD_BASE64.test(content)) return null
  try {
    const binary = atob(content)
    const bytes = new Uint8Array(binary.length)
    for (let at = 0; at < binary.length; at += 1) bytes[at] = binary.charCodeAt(at)
    return bytes
  } catch {
    return null
  }
}

const isBytes = (given: unknown): given is DashboardBytes => given instanceof Uint8Array

const contentOf = (entry: object): DashboardBytes | null => {
  if (!('content' in entry)) return null
  const { content } = entry
  if (isBytes(content)) return content
  return typeof content === 'string' && content ? decoded(content) : null
}

export const inboundInlineOf = (inboundId: string, given: unknown): Map<string, DashboardBytes> => {
  const contents = new Map<string, DashboardBytes>()
  if (!Array.isArray(given)) return contents
  const entries = given.filter(
    (entry): entry is object => typeof entry === 'object' && entry !== null,
  )
  for (const [index, entry] of entries.slice(0, DASHBOARD_INBOUND_FILES_MAX).entries()) {
    const bytes = contentOf(entry)
    if (bytes) contents.set(inboundFileIdOf(inboundId, index), bytes)
  }
  return contents
}

const linkless = (file: DashboardInboundFile): boolean =>
  file.state === DASHBOARD_INBOUND_FILE_STATES.PENDING && !file.link

export const inboundInlineKept = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  contents: Map<string, DashboardBytes>,
): Promise<DashboardInboundRow> => {
  const files = inboundFilesOf(row)
  const storage = ports.files
  if (!storage || !files.some(linkless)) return row
  let room = await storageRoomOf(store, ports.now(), row.workspaceId)
  const next: DashboardInboundFile[] = []
  const stored: DashboardStorageEntry[] = []
  for (const file of files) {
    const bytes = contents.get(file.id)
    if (!linkless(file)) {
      next.push(file)
      continue
    }
    if (!bytes) {
      next.push(inboundNotKept(file, null))
      continue
    }
    if (bytes.byteLength > room) {
      next.push(inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.STORAGE_FULL))
      continue
    }
    const key = inboundFileKeyOf(row.workspaceId, row.id, file.id)
    try {
      const entry: DashboardStorageEntry = { id: file.id, key, size: bytes.byteLength }
      await storage.put(key, bytes, inboundMediaTypeOf(file.mimeType))
      await storageKept(store, ports.now(), row.workspaceId, entry)
      stored.push(entry)
      room -= bytes.byteLength
      next.push({
        ...file,
        size: bytes.byteLength,
        state: DASHBOARD_INBOUND_FILE_STATES.STORED,
        key,
        link: null,
        expiresAt: null,
        cause: null,
      })
    } catch (cause) {
      log.warn('inbound_inline_failed', {
        workspaceId: row.workspaceId,
        inboundId: row.id,
        fileId: file.id,
        error: cause instanceof Error ? cause.message : String(cause),
      })
      next.push(inboundNotKept(file, null))
    }
  }
  return inboundFilesSettled(store, ports, row, {
    files: next,
    stored,
    change: (current, attachments) => {
      const at = ports.now()
      return {
        ...current,
        updatedAt: at,
        attachments,
        dueAt: inboundDueOf(attachments, current.raw ?? null, at),
      }
    },
  })
}
