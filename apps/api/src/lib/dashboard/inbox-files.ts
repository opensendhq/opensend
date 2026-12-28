import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_ATTACHMENTS_MAX_BYTES } from '#api/constants/dashboard-emails'
import { DASHBOARD_INBOUND_KEY_JOIN } from '#api/constants/dashboard-inbound'
import {
  DASHBOARD_INBOX_DOWNLOAD_MS,
  DASHBOARD_INBOX_FILES_ROOT,
  DASHBOARD_INBOX_LINKS_STEP_MS,
  DASHBOARD_INBOX_STORED_JOIN,
  DASHBOARD_THREAD_ROWS_PER_STEP,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { base64Of } from '#api/lib/dashboard/base64'
import { refused } from '#api/lib/dashboard/errors'
import { hostedKindOf } from '#api/lib/dashboard/image-download'
import { binaryOf, bytesOf } from '#api/lib/dashboard/image-upload'
import { fileLinkOf, inboundMediaTypeOf } from '#api/lib/dashboard/inbound-files'
import { retried } from '#api/lib/dashboard/retried'
import { storageFreed, storageTaken } from '#api/lib/dashboard/storage'
import { createLog } from '#api/lib/log'
import type {
  DashboardEmailFile,
  DashboardPorts,
  DashboardRowName,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardInboundDownloadLink } from '#api/types/interfaces/dashboard-inbound'
import type {
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxFileRead,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardStoredFileRow } from '#api/types/interfaces/dashboard-storage'
import type { DashboardBytes, DashboardFileBody } from '#api/types/types/dashboard-images'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const inboxFilesPrefixOf = (workspaceId: string): string =>
  [DASHBOARD_INBOX_FILES_ROOT, workspaceId, ''].join(DASHBOARD_INBOUND_KEY_JOIN)

const filesPrefixOf = (inbox: DashboardRowName): string =>
  [inboxFilesPrefixOf(inbox.workspaceId), inbox.id, DASHBOARD_INBOUND_KEY_JOIN].join('')

export const linksFrom = (now: number): number =>
  Math.ceil(now / DASHBOARD_INBOX_LINKS_STEP_MS) * DASHBOARD_INBOX_LINKS_STEP_MS

const storedIdOf = (inboxId: string, fileId: string): string =>
  [inboxId, fileId].join(DASHBOARD_INBOX_STORED_JOIN)

const bytesWithin = async (
  body: DashboardFileBody,
  room: number,
): Promise<DashboardBytes | null> => {
  if (!(body instanceof ReadableStream)) return body.byteLength > room ? null : body
  const reader = body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength
    if (size > room) {
      await reader.cancel().catch(() => undefined)
      return null
    }
    chunks.push(part.value)
  }
  const whole = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    whole.set(chunk, at)
    at += chunk.byteLength
  }
  return whole
}

const fileGiven = async (
  ports: DashboardPorts,
  file: DashboardEmailFile,
  room: number,
  until: number,
): Promise<DashboardBytes> => {
  if (!file.path) {
    const binary = binaryOf(file.content ?? '')
    if (binary === null) throw refused(DASHBOARD_REFUSALS.FILE_UNREADABLE)
    if (binary.length > room) throw refused(DASHBOARD_REFUSALS.ATTACHMENTS_TOO_LARGE)
    return bytesOf(binary)
  }
  const left = until - ports.now()
  const got = left > 0 ? await ports.downloadFile(file.path, left) : null
  if (!got?.ok) throw refused(DASHBOARD_REFUSALS.FILE_UNREADABLE)
  let bytes: DashboardBytes | null
  try {
    bytes = await bytesWithin(got.body, room)
  } catch {
    throw refused(DASHBOARD_REFUSALS.FILE_UNREADABLE)
  }
  if (!bytes) throw refused(DASHBOARD_REFUSALS.ATTACHMENTS_TOO_LARGE)
  return bytes
}

export const filesGiven = async (
  ports: DashboardPorts,
  files: readonly DashboardEmailFile[],
  held = 0,
): Promise<DashboardInboxFileRead[]> => {
  const until = ports.now() + DASHBOARD_INBOX_DOWNLOAD_MS
  const read: DashboardInboxFileRead[] = []
  let room = DASHBOARD_ATTACHMENTS_MAX_BYTES - held
  for (const file of files) {
    const bytes = await fileGiven(ports, file, room, until)
    room -= bytes.byteLength
    read.push({
      filename: file.filename,
      contentType: file.contentType ?? hostedKindOf(bytes),
      contentId: file.contentId ?? null,
      bytes,
    })
  }
  return read
}

export const filesFreed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardRowName,
  files: readonly DashboardInboxFile[],
): Promise<void> => {
  const prefix = filesPrefixOf(inbox)
  const own = files.filter((file) => file.key?.startsWith(prefix))
  if (own.length === 0) return
  const keys = own.flatMap((file) => (file.key ? [file.key] : []))
  try {
    await retried(ports, async () => ports.files?.remove(keys))
  } catch (cause) {
    log.error('inbox_files_not_removed', {
      workspaceId: inbox.workspaceId,
      inboxId: inbox.id,
      error: cause instanceof Error ? cause.message : String(cause),
    })
  }
  const ids = own.map((file) => storedIdOf(inbox.id, file.id))
  await retried(ports, () => storageFreed(store, ports.now(), inbox.workspaceId, ids))
}

const unkept = (ports: DashboardPorts, file: DashboardInboxFileRead): DashboardInboxFile => ({
  id: ports.id(DASHBOARD_ID_PREFIXES.FILE),
  filename: file.filename,
  contentType: file.contentType,
  size: file.bytes.byteLength,
  contentId: file.contentId,
  key: null,
})

export const filesNamed = (
  ports: DashboardPorts,
  files: readonly DashboardInboxFileRead[],
): DashboardInboxFile[] => files.map((file) => unkept(ports, file))

export const filesKept = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardRowName,
  files: readonly DashboardInboxFileRead[],
): Promise<DashboardInboxFile[] | null> => {
  const storage = ports.files
  if (files.length === 0) return []
  if (!storage) return null
  const kept: DashboardInboxFile[] = []
  try {
    for (const read of files) {
      const named = unkept(ports, read)
      const key = `${filesPrefixOf(inbox)}${named.id}`
      const entry = { id: storedIdOf(inbox.id, named.id), key, size: read.bytes.byteLength }
      kept.push({ ...named, key })
      const stored = await retried(ports, async () => {
        const { fits } = await storageTaken(store, ports.now(), inbox.workspaceId, entry)
        if (fits) await storage.put(key, read.bytes, inboundMediaTypeOf(read.contentType ?? ''))
        return fits
      })
      if (!stored) {
        await filesFreed(store, ports, inbox, kept)
        return null
      }
    }
  } catch (cause) {
    await filesFreed(store, ports, inbox, kept)
    throw cause
  }
  return kept
}

export const filesRead = async (
  ports: DashboardPorts,
  files: readonly DashboardInboxFile[],
): Promise<DashboardInboxFileRead[] | null> => {
  const read: DashboardInboxFileRead[] = []
  let room = DASHBOARD_ATTACHMENTS_MAX_BYTES
  for (const file of files) {
    const stored = file.key ? await ports.files?.get(file.key) : null
    if (!stored) return null
    const bytes = await bytesWithin(stored.body, room)
    if (!bytes) throw refused(DASHBOARD_REFUSALS.ATTACHMENTS_TOO_LARGE)
    room -= bytes.byteLength
    read.push({
      filename: file.filename,
      contentType: file.contentType,
      contentId: file.contentId,
      bytes,
    })
  }
  return read
}

export const storedKeysOf = async (
  store: DashboardStore,
  workspaceId: string,
  links: readonly DashboardInboxEmailRow[],
): Promise<Set<string>> => {
  const ids = links.flatMap(({ inboxId, files }) => {
    const own = filesPrefixOf({ id: inboxId, workspaceId })
    return files.flatMap(({ id, key }) => {
      if (!key) return []
      return [key.startsWith(own) ? storedIdOf(inboxId, id) : id]
    })
  })
  if (ids.length === 0) return new Set()
  const rows = await store.getMany(DASHBOARD_COLLECTIONS.STORED_FILES, workspaceId, ids)
  return new Set(rows.map(({ key }) => key))
}

export const draftLinksOf = async (
  ports: DashboardPorts,
  draft: DashboardInboxDraftRow,
): Promise<Map<string, DashboardInboundDownloadLink>> => {
  const now = linksFrom(ports.now())
  const links = new Map<string, DashboardInboundDownloadLink>()
  await Promise.all(
    draft.files.map(async ({ id, key, contentType }) => {
      const link = key ? await fileLinkOf(ports, draft, { id, type: contentType ?? '' }, now) : null
      if (link) links.set(id, link)
    }),
  )
  return links
}

export const emailFilesOf = (files: readonly DashboardInboxFileRead[]): DashboardEmailFile[] =>
  files.map(({ filename, contentType, contentId, bytes }) => ({
    filename,
    content: base64Of(bytes),
    ...(contentType ? { contentType } : {}),
    ...(contentId ? { contentId } : {}),
  }))

export const inboxFilesRemoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  inbox: DashboardRowName,
): Promise<void> => {
  await ports.files?.removeUnder(filesPrefixOf(inbox))
  const prefix = storedIdOf(inbox.id, '')
  let after: string | null = null
  for (;;) {
    const rows: DashboardStoredFileRow[] = await store.walk(DASHBOARD_COLLECTIONS.STORED_FILES, {
      workspaceId: inbox.workspaceId,
      prefix,
      after,
      limit: DASHBOARD_THREAD_ROWS_PER_STEP,
    })
    await storageFreed(
      store,
      ports.now(),
      inbox.workspaceId,
      rows.map((row) => row.id),
    )
    after = rows.at(-1)?.id ?? null
    if (rows.length < DASHBOARD_THREAD_ROWS_PER_STEP) return
  }
}

export const removeInboxFilesOf = async (
  ports: DashboardPorts,
  workspaceId: string,
): Promise<number> => (await ports.files?.removeUnder(inboxFilesPrefixOf(workspaceId))) ?? 0
