import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_HEX_RADIX,
  DASHBOARD_LOG_SCOPE,
} from '#api/constants/dashboard'
import { DASHBOARD_IMAGE_TYPES } from '#api/constants/dashboard-images'
import {
  DASHBOARD_CONTENT_DISPOSITION_HEADER,
  DASHBOARD_INBOUND_CID,
  DASHBOARD_INBOUND_CONTENT_ID_EDGES,
  DASHBOARD_INBOUND_DISPOSITIONS,
  DASHBOARD_INBOUND_DOWNLOAD_HEADERS,
  DASHBOARD_INBOUND_DOWNLOAD_TTL_MS,
  DASHBOARD_INBOUND_EMAILS_PER_TICK,
  DASHBOARD_INBOUND_FAULTS,
  DASHBOARD_INBOUND_FILE_CAUSES,
  DASHBOARD_INBOUND_FILE_ID_PREFIX,
  DASHBOARD_INBOUND_FILE_MAX_BYTES,
  DASHBOARD_INBOUND_FILE_REASONS,
  DASHBOARD_INBOUND_FILE_STATES,
  DASHBOARD_INBOUND_FILE_TIMEOUT_MS,
  DASHBOARD_INBOUND_FILES_MAX_BYTES,
  DASHBOARD_INBOUND_FILES_PER_TICK,
  DASHBOARD_INBOUND_FIRST_BYTES,
  DASHBOARD_INBOUND_FIRST_FILES,
  DASHBOARD_INBOUND_FIRST_LANES,
  DASHBOARD_INBOUND_FIRST_MS,
  DASHBOARD_INBOUND_GONE_HEADERS,
  DASHBOARD_INBOUND_GONE_STATUS,
  DASHBOARD_INBOUND_ID_JOIN,
  DASHBOARD_INBOUND_ID_STEM,
  DASHBOARD_INBOUND_INLINE_PURPOSE,
  DASHBOARD_INBOUND_KEY_JOIN,
  DASHBOARD_INBOUND_KEY_ROOT,
  DASHBOARD_INBOUND_KIND_STATUS,
  DASHBOARD_INBOUND_LEASE_MS,
  DASHBOARD_INBOUND_LINK_LIFE_MS,
  DASHBOARD_INBOUND_MISSING_STATUS,
  DASHBOARD_INBOUND_NAME_CONTROL,
  DASHBOARD_INBOUND_NAME_FALLBACK,
  DASHBOARD_INBOUND_NAME_FILL,
  DASHBOARD_INBOUND_NAME_MAX,
  DASHBOARD_INBOUND_NAME_PATH,
  DASHBOARD_INBOUND_NAME_RESERVED,
  DASHBOARD_INBOUND_NAME_UNSAFE,
  DASHBOARD_INBOUND_NOT_KEPT_REASON,
  DASHBOARD_INBOUND_PERCENT,
  DASHBOARD_INBOUND_RAW_MAX_BYTES,
  DASHBOARD_INBOUND_RAW_OUTCOMES,
  DASHBOARD_INBOUND_REMOVED_REASON,
  DASHBOARD_INBOUND_RETRY_MS,
  DASHBOARD_INBOUND_SNIFF_BYTES,
  DASHBOARD_INBOUND_TICK_MS,
  DASHBOARD_INBOUND_TOKEN_PARTS,
  DASHBOARD_INBOUND_TOKEN_PURPOSE,
  DASHBOARD_INBOUND_TOKEN_SEPARATOR,
  DASHBOARD_INBOUND_TOKEN_TIME,
  DASHBOARD_INBOUND_TOO_LARGE_REASON,
  DASHBOARD_INBOUND_TYPE,
  DASHBOARD_INBOUND_TYPE_FALLBACK,
  DASHBOARD_INBOUND_TYPE_PARAMETER,
  DASHBOARD_INBOUND_WAIT_MAX_MS,
  dashboardInboundDisposition,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { valuesOf } from '#api/constants/sets'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { imageKindOf } from '#api/lib/dashboard/image-download'
import { inboundBodyFreed } from '#api/lib/dashboard/inbound-body'
import { inboundPartsFit, inboundPartsOf } from '#api/lib/dashboard/inbound-parts'
import { inLanes } from '#api/lib/dashboard/lanes'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { retried } from '#api/lib/dashboard/retried'
import { isSealed, sameText } from '#api/lib/dashboard/seal'
import { storageFreed, storageKept, storageRoomOf } from '#api/lib/dashboard/storage'
import { createLog } from '#api/lib/log'
import type {
  DashboardInboundRow,
  DashboardPorts,
  DashboardRowName,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'
import type {
  DashboardInboundBudget,
  DashboardInboundChoice,
  DashboardInboundCopy,
  DashboardInboundDownloadLink,
  DashboardInboundDownloadToken,
  DashboardInboundFile,
  DashboardInboundFileMeta,
  DashboardInboundPart,
  DashboardInboundRaw,
  DashboardInboundRawRead,
  DashboardInboundServed,
  DashboardInboundSettling,
  DashboardInboundSniffed,
  DashboardLinkedFile,
  DashboardServedFile,
} from '#api/types/interfaces/dashboard-inbound'
import type {
  DashboardInboxFile,
  DashboardInboxRawLink,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'
import type { DashboardPlatformRoutedFile } from '#api/types/interfaces/dashboard-platform'
import type { DashboardBytes, DashboardFileBody } from '#api/types/types/dashboard-images'
import type {
  DashboardInboundDisposition,
  DashboardInboundFault,
  DashboardInboundFileCause,
  DashboardInboundFileState,
} from '#api/types/types/dashboard-inbound'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const inboundFileIdOf = (inboundId: string, index: number): string => {
  const stem = inboundId.startsWith(DASHBOARD_INBOUND_ID_STEM)
    ? inboundId.slice(DASHBOARD_INBOUND_ID_STEM.length)
    : inboundId
  return [DASHBOARD_INBOUND_FILE_ID_PREFIX, stem, String(index)].join(DASHBOARD_INBOUND_ID_JOIN)
}

export const inboundFilesPrefixOf = (workspaceId: string): string =>
  [DASHBOARD_INBOUND_KEY_ROOT, workspaceId, ''].join(DASHBOARD_INBOUND_KEY_JOIN)

export const inboundEmailPrefixOf = (workspaceId: string, inboundId: string): string =>
  `${inboundFilesPrefixOf(workspaceId)}${inboundId}${DASHBOARD_INBOUND_KEY_JOIN}`

export const inboundFileKeyOf = (workspaceId: string, inboundId: string, fileId: string): string =>
  `${inboundEmailPrefixOf(workspaceId, inboundId)}${fileId}`

export const inboundFilesOf = (row: DashboardInboundRow): DashboardInboundFile[] =>
  row.attachments.map((file, index) => ({
    id: file.id ?? inboundFileIdOf(row.id, index),
    filename: file.filename,
    mimeType: file.mimeType,
    size: file.size,
    state: file.state ?? DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT,
    key: file.key ?? null,
    link: file.link ?? null,
    expiresAt: file.expiresAt ?? null,
    attempts: file.attempts ?? 0,
    contentId: file.contentId ?? null,
    disposition: file.disposition ?? null,
    cause: file.cause ?? (file.state === undefined ? DASHBOARD_INBOUND_FILE_CAUSES.BEFORE : null),
  }))

const isWaiting = (file: DashboardInboundFile): boolean =>
  file.state === DASHBOARD_INBOUND_FILE_STATES.PENDING

const isStored = (file: DashboardInboundFile): boolean =>
  file.state === DASHBOARD_INBOUND_FILE_STATES.STORED

const isOver = (file: DashboardInboundFile, now: number): boolean => (file.expiresAt ?? 0) <= now

export const inboundFileStateOf = (
  file: DashboardInboundFile,
  now: number,
): DashboardInboundFileState =>
  isWaiting(file) && isOver(file, now) ? DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT : file.state

export const inboundFileReasonOf = (file: DashboardInboundFile, now: number): string | null => {
  const state = inboundFileStateOf(file, now)
  if (state === DASHBOARD_INBOUND_FILE_STATES.REMOVED) return DASHBOARD_INBOUND_REMOVED_REASON
  if (state === DASHBOARD_INBOUND_FILE_STATES.TOO_LARGE) return DASHBOARD_INBOUND_TOO_LARGE_REASON
  if (state !== DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT) return null
  if (isWaiting(file)) return DASHBOARD_INBOUND_FILE_REASONS[DASHBOARD_INBOUND_FILE_CAUSES.EXPIRED]
  return file.cause ? DASHBOARD_INBOUND_FILE_REASONS[file.cause] : DASHBOARD_INBOUND_NOT_KEPT_REASON
}

export const inboundFileMetaOf = (file: DashboardInboundFile): DashboardInboundFileMeta => ({
  id: file.id,
  filename: file.filename,
  mimeType: file.mimeType,
  size: file.size,
  contentId: file.contentId,
  disposition: file.disposition,
})

export const inboundMediaTypeOf = (given: string): string => {
  const [named = ''] = given.split(DASHBOARD_INBOUND_TYPE_PARAMETER)
  const type = named.trim().toLowerCase()
  return DASHBOARD_INBOUND_TYPE.test(type) ? type : DASHBOARD_INBOUND_TYPE_FALLBACK
}

const showsInline = (given: string): boolean =>
  valuesOf(DASHBOARD_IMAGE_TYPES).some((type) => type === inboundMediaTypeOf(given))

export const inboundShowsInline = (file: DashboardInboundFile): boolean =>
  showsInline(file.mimeType)

const percentOf = (letter: string): string =>
  `${DASHBOARD_INBOUND_PERCENT}${letter.charCodeAt(0).toString(DASHBOARD_HEX_RADIX).toUpperCase()}`

export const inboundDispositionOf = (
  filename: string,
  kind: DashboardInboundDisposition,
): string => {
  const name =
    filename
      .replace(DASHBOARD_INBOUND_NAME_CONTROL, '')
      .replace(DASHBOARD_INBOUND_NAME_PATH, DASHBOARD_INBOUND_NAME_FILL)
      .trim()
      .slice(0, DASHBOARD_INBOUND_NAME_MAX) || DASHBOARD_INBOUND_NAME_FALLBACK
  const plain = name.replace(DASHBOARD_INBOUND_NAME_UNSAFE, DASHBOARD_INBOUND_NAME_FILL)
  try {
    const wide = encodeURIComponent(name).replace(DASHBOARD_INBOUND_NAME_RESERVED, percentOf)
    return dashboardInboundDisposition(kind, plain, wide)
  } catch {
    return dashboardInboundDisposition(kind, plain, null)
  }
}

const textOf = (given: unknown): string => (typeof given === 'string' ? given : '')

const sizeOf = (given: unknown): number =>
  typeof given === 'number' && Number.isFinite(given) && given > 0 ? Math.trunc(given) : 0

const recordOf = (given: unknown): Record<string, unknown> =>
  typeof given === 'object' && given !== null && !Array.isArray(given)
    ? (given as Record<string, unknown>)
    : {}

const entriesOf = (given: unknown): DashboardPlatformRoutedFile[] =>
  Array.isArray(given)
    ? given.filter(
        (entry): entry is DashboardPlatformRoutedFile => typeof entry === 'object' && entry !== null,
      )
    : []

export const inboundFileCountOf = (given: unknown): number => entriesOf(given).length

const linkEndOf = (given: unknown, now: number): number => {
  const named = Date.parse(textOf(given))
  const end = Number.isFinite(named) ? named : now + DASHBOARD_INBOUND_LINK_LIFE_MS
  return Math.min(end, now + DASHBOARD_INBOUND_WAIT_MAX_MS)
}

export const sealedLink = (ports: DashboardPorts, url: string): Promise<string> =>
  ports.vault ? ports.vault.seal(url) : Promise.resolve(url)

export const openedLink = async (ports: DashboardPorts, link: string): Promise<string | null> => {
  if (!isSealed(link)) return link
  return ports.vault ? ports.vault.open(link) : null
}

export const inboundContentIdOf = (given: unknown): string | null => {
  const id = textOf(given).trim().replace(DASHBOARD_INBOUND_CONTENT_ID_EDGES, '')
  return id && id.length <= DASHBOARD_INBOUND_NAME_MAX ? id : null
}

const namedDisposition = (inline: unknown): DashboardInboundDisposition | null => {
  if (typeof inline !== 'boolean') return null
  return inline ? DASHBOARD_INBOUND_DISPOSITIONS.INLINE : DASHBOARD_INBOUND_DISPOSITIONS.ATTACHMENT
}

export const inboundNotKept = (
  file: DashboardInboundFile,
  cause: DashboardInboundFileCause | null,
): DashboardInboundFile => ({
  ...file,
  state: DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT,
  link: null,
  expiresAt: null,
  cause,
})

const nameOf = (given: unknown): string =>
  textOf(given).replace(DASHBOARD_INBOUND_NAME_CONTROL, '').slice(0, DASHBOARD_INBOUND_NAME_MAX)

export const inboundFilesFrom = async (
  ports: DashboardPorts,
  inboundId: string,
  given: unknown,
  now: number,
  infected: boolean,
): Promise<DashboardInboundFile[]> => {
  const files: DashboardInboundFile[] = []
  let taken = 0
  for (const [index, entry] of entriesOf(given).slice(0, DASHBOARD_INBOUND_FILES_MAX).entries()) {
    const size = sizeOf(entry.size)
    const file: DashboardInboundFile = {
      id: inboundFileIdOf(inboundId, index),
      filename: nameOf(entry.filename),
      mimeType: textOf(entry.mimeType).slice(0, DASHBOARD_INBOUND_NAME_MAX),
      size,
      state: DASHBOARD_INBOUND_FILE_STATES.PENDING,
      key: null,
      link: null,
      expiresAt: null,
      attempts: 0,
      contentId: inboundContentIdOf(entry.contentId),
      disposition: namedDisposition(entry.inline),
      cause: null,
    }
    const fits =
      size <= DASHBOARD_INBOUND_FILE_MAX_BYTES &&
      taken + size <= DASHBOARD_INBOUND_FILES_MAX_BYTES
    const expiresAt = linkEndOf(entry.expiresAt, now)
    const url = textOf(entry.url)
    if (infected) {
      files.push(inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.INFECTED))
    } else if (!fits) {
      files.push({ ...file, state: DASHBOARD_INBOUND_FILE_STATES.TOO_LARGE })
    } else if (!ports.files) {
      files.push(inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.OFF))
    } else if (entry.content instanceof Uint8Array || textOf(entry.content)) {
      taken += size
      files.push({ ...file, expiresAt })
    } else if (!publicAddressOf(url)) {
      files.push(inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.ADDRESS))
    } else if (expiresAt <= now) {
      files.push(inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.EXPIRED))
    } else {
      taken += size
      files.push({ ...file, link: await sealedLink(ports, url), expiresAt })
    }
  }
  return files
}

export const inboundRawFrom = async (
  ports: DashboardPorts,
  given: unknown,
  files: number,
  html: string | null,
  now: number,
): Promise<DashboardInboundRaw | null> => {
  if (files === 0 || !DASHBOARD_INBOUND_CID.test(html ?? '')) return null
  const raw = recordOf(given)
  const url = textOf(raw.url)
  const size = sizeOf(raw.size)
  const expiresAt = linkEndOf(raw.expiresAt, now)
  const readable =
    publicAddressOf(url) !== null &&
    size > 0 &&
    size <= DASHBOARD_INBOUND_RAW_MAX_BYTES &&
    expiresAt > now
  if (!readable) return null
  return { link: await sealedLink(ports, url), size, expiresAt, attempts: 0, files }
}

export const rawLinkFrom = async (
  ports: DashboardPorts,
  given: unknown,
  now: number,
): Promise<DashboardInboxRawLink | null> => {
  const raw = recordOf(given)
  const url = textOf(raw.url)
  const expiresAt = linkEndOf(raw.expiresAt, now)
  return publicAddressOf(url) && expiresAt > now
    ? { link: await sealedLink(ports, url), expiresAt }
    : null
}

const waitAfter = (attempts: number): number =>
  attempts > 0
    ? (DASHBOARD_INBOUND_RETRY_MS[Math.min(attempts, DASHBOARD_INBOUND_RETRY_MS.length) - 1] ?? 0)
    : 0

export const inboundDueOf = (
  files: DashboardInboundFile[],
  raw: DashboardInboundRaw | null,
  now: number,
): number | null => {
  const times = [
    ...files
      .filter(isWaiting)
      .map((file) => Math.min(now + waitAfter(file.attempts), file.expiresAt ?? now)),
    ...(raw ? [Math.min(now + waitAfter(raw.attempts), raw.expiresAt)] : []),
  ]
  return times.length === 0 ? null : Math.min(...times)
}

export const inboundLeaseOf = (
  files: DashboardInboundFile[],
  raw: DashboardInboundRaw | null,
  now: number,
): number | null => (files.some(isWaiting) || raw ? now + DASHBOARD_INBOUND_LEASE_MS : null)

const copied = async (
  ports: DashboardPorts,
  storage: DashboardFilesPort,
  key: string,
  file: DashboardInboundFile,
  timeoutMs: number,
): Promise<DashboardInboundFault | null> => {
  const type = inboundMediaTypeOf(file.mimeType)
  try {
    if (file.size === 0) {
      await storage.put(key, new Uint8Array(), type)
      return null
    }
    const link = file.link ? await openedLink(ports, file.link) : null
    if (!link) return DASHBOARD_INBOUND_FAULTS.SEALED
    const got = await ports.downloadFile(link, timeoutMs)
    if (!got.ok) return got.fault
    await storage.put(key, got.body, type, file.size)
    return null
  } catch {
    return DASHBOARD_INBOUND_FAULTS.STORAGE
  }
}

const attempted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  file: DashboardInboundFile,
  budget: DashboardInboundBudget,
): Promise<DashboardInboundCopy> => {
  const storage = ports.files
  const now = ports.now()
  if (!storage) {
    return {
      file: inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.OFF),
      stored: null,
      skipped: false,
    }
  }
  if (isOver(file, now)) {
    return {
      file: inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.EXPIRED),
      stored: null,
      skipped: false,
    }
  }
  if (now >= budget.until) return { file, stored: null, skipped: true }
  const key = inboundFileKeyOf(row.workspaceId, row.id, file.id)
  const timeoutMs = budget.capped
    ? Math.min(budget.timeoutMs, budget.until - now)
    : budget.timeoutMs
  const fault = await copied(ports, storage, key, file, timeoutMs)
  if (fault === null) {
    await storageKept(store, ports.now(), row.workspaceId, { id: file.id, key, size: file.size })
    return {
      file: {
        ...file,
        state: DASHBOARD_INBOUND_FILE_STATES.STORED,
        key,
        link: null,
        expiresAt: null,
        cause: null,
      },
      stored: key,
      skipped: false,
    }
  }
  const attempts = file.attempts + 1
  log.warn('inbound_file_failed', {
    workspaceId: row.workspaceId,
    inboundId: row.id,
    fileId: file.id,
    fault,
    attempts,
  })
  return { file: { ...file, attempts }, stored: null, skipped: false }
}

const chosenFor = (
  files: DashboardInboundFile[],
  budget: DashboardInboundBudget,
  room: number,
): DashboardInboundChoice => {
  const chosen: DashboardInboundFile[] = []
  const full: DashboardInboundFile[] = []
  let taken = 0
  let left = room
  const waiting = files.filter(isWaiting).toSorted((first, second) => first.attempts - second.attempts)
  for (const file of waiting) {
    if (file.size > left) {
      full.push(inboundNotKept(file, DASHBOARD_INBOUND_FILE_CAUSES.STORAGE_FULL))
      continue
    }
    if (chosen.length >= budget.files || taken + file.size > budget.bytes) continue
    taken += file.size
    left -= file.size
    chosen.push(file)
  }
  return { chosen, full }
}

const rawRead = async (
  ports: DashboardPorts,
  raw: DashboardInboundRaw,
  files: DashboardInboundFile[],
  budget: DashboardInboundBudget,
): Promise<DashboardInboundRawRead> => {
  const now = ports.now()
  if (raw.expiresAt <= now) return { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.GONE, parts: [] }
  if (raw.size > budget.bytes || now >= budget.until) {
    return { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.SKIPPED, parts: [] }
  }
  const link = await openedLink(ports, raw.link)
  if (!link) return { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.GONE, parts: [] }
  const timeoutMs = budget.capped
    ? Math.min(budget.timeoutMs, budget.until - now)
    : budget.timeoutMs
  try {
    const got = await ports.downloadFile(link, timeoutMs)
    if (!got.ok) return { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.FAILED, parts: [] }
    const read = await inboundPartsOf(got.body, DASHBOARD_INBOUND_RAW_MAX_BYTES)
    if (!read.parts) {
      return {
        outcome: read.retry
          ? DASHBOARD_INBOUND_RAW_OUTCOMES.FAILED
          : DASHBOARD_INBOUND_RAW_OUTCOMES.MISMATCH,
        parts: [],
      }
    }
    return inboundPartsFit(read.parts, files, raw.files)
      ? { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.READ, parts: read.parts }
      : { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.MISMATCH, parts: [] }
  } catch {
    return { outcome: DASHBOARD_INBOUND_RAW_OUTCOMES.FAILED, parts: [] }
  }
}

const rawAfter = (
  raw: DashboardInboundRaw,
  read: DashboardInboundRawRead,
  now: number,
): DashboardInboundRaw | null => {
  if (read.outcome === DASHBOARD_INBOUND_RAW_OUTCOMES.SKIPPED) return raw
  if (read.outcome !== DASHBOARD_INBOUND_RAW_OUTCOMES.FAILED) return null
  return raw.expiresAt > now ? { ...raw, attempts: raw.attempts + 1 } : null
}

const withPart = (
  file: DashboardInboundFile,
  part: DashboardInboundPart | undefined,
): DashboardInboundFile =>
  part ? { ...file, contentId: part.contentId, disposition: part.disposition } : file

const storedDropped = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  entries: DashboardStorageEntry[],
): Promise<void> => {
  if (entries.length === 0) return
  await ports.files?.remove(entries.map((entry) => entry.key))
  await storageFreed(
    store,
    ports.now(),
    workspaceId,
    entries.map((entry) => entry.id),
  )
}

export const inboundFilesSettled = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  { files: settled, stored, change }: DashboardInboundSettling,
): Promise<DashboardInboundRow> => {
  const byId = new Map(settled.map((file) => [file.id, file]))
  const written = await changedRow(store, DASHBOARD_COLLECTIONS.INBOUND, {
    read: () => store.get(DASHBOARD_COLLECTIONS.INBOUND, row.workspaceId, row.id),
    change: (current) =>
      change(
        current,
        inboundFilesOf(current).map((file) =>
          file.state === DASHBOARD_INBOUND_FILE_STATES.REMOVED ? file : (byId.get(file.id) ?? file),
        ),
      ),
  })
  const kept = written ? inboundFilesOf(written.after).filter(isStored) : []
  const there = new Set(kept.map((file) => file.id))
  const lost = stored.filter((entry) => !there.has(entry.id))
  await storedDropped(store, ports, row.workspaceId, lost)
  return written?.after ?? row
}

export const copyInboundFiles = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  budget: DashboardInboundBudget,
): Promise<DashboardInboundRow> => {
  const files = inboundFilesOf(row)
  const raw = row.raw ?? null
  const room =
    ports.files && files.some(isWaiting)
      ? await storageRoomOf(store, ports.now(), row.workspaceId)
      : Number.POSITIVE_INFINITY
  const choice = chosenFor(files, budget, room)
  const work = (file: DashboardInboundFile): Promise<DashboardInboundCopy> =>
    attempted(store, ports, row, file, budget)
  const [copies, read] = await Promise.all([
    inLanes(choice.chosen, budget.lanes, work),
    raw ? rawRead(ports, raw, files, budget) : Promise.resolve(null),
  ])
  if (read?.outcome === DASHBOARD_INBOUND_RAW_OUTCOMES.MISMATCH) {
    log.warn('inbound_parts_mismatch', { workspaceId: row.workspaceId, inboundId: row.id })
  }
  const stored = copies.flatMap((copy) =>
    copy.stored ? [{ id: copy.file.id, key: copy.stored, size: copy.file.size }] : [],
  )
  const parts = read?.outcome === DASHBOARD_INBOUND_RAW_OUTCOMES.READ ? read.parts : null
  const skipped =
    copies.some((copy) => copy.skipped) || read?.outcome === DASHBOARD_INBOUND_RAW_OUTCOMES.SKIPPED
  return inboundFilesSettled(store, ports, row, {
    files: [...choice.full, ...copies.map((copy) => copy.file)],
    stored,
    change: (current, merged) => {
      const at = ports.now()
      const attachments = parts ? merged.map((file, index) => withPart(file, parts[index])) : merged
      const nextRaw = raw && read ? rawAfter(raw, read, at) : (current.raw ?? null)
      return {
        ...current,
        updatedAt: at,
        attachments,
        raw: nextRaw,
        dueAt: skipped ? at : inboundDueOf(attachments, nextRaw, at),
      }
    },
  })
}

export const firstInboundCopy = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
): Promise<DashboardInboundRow> => {
  if (!inboundFilesOf(row).some(isWaiting) && !row.raw) return row
  try {
    return await copyInboundFiles(store, ports, row, {
      until: ports.now() + DASHBOARD_INBOUND_FIRST_MS,
      bytes: DASHBOARD_INBOUND_FIRST_BYTES,
      files: DASHBOARD_INBOUND_FIRST_FILES,
      timeoutMs: DASHBOARD_INBOUND_FIRST_MS,
      lanes: DASHBOARD_INBOUND_FIRST_LANES,
      capped: true,
    })
  } catch (cause) {
    log.error('inbound_files_failed', {
      workspaceId: row.workspaceId,
      inboundId: row.id,
      error: cause instanceof Error ? cause.message : String(cause),
    })
    return row
  }
}

export const copyDueInboundFiles = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const started = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.INBOUND,
    started,
    started + DASHBOARD_INBOUND_LEASE_MS,
    DASHBOARD_INBOUND_EMAILS_PER_TICK,
  )
  let left = DASHBOARD_INBOUND_FILES_PER_TICK
  for (const row of due) {
    const files = Math.min(left, inboundFilesOf(row).filter(isWaiting).length)
    left -= files
    try {
      await copyInboundFiles(store, ports, row, {
        until: started + DASHBOARD_INBOUND_TICK_MS,
        bytes: Number.MAX_SAFE_INTEGER,
        files,
        timeoutMs: DASHBOARD_INBOUND_FILE_TIMEOUT_MS,
        lanes: 1,
        capped: false,
      })
    } catch (cause) {
      log.error('inbound_files_failed', {
        workspaceId: row.workspaceId,
        inboundId: row.id,
        error: cause instanceof Error ? cause.message : String(cause),
      })
    }
  }
  return due.length
}

const tokenFor = async (
  ports: DashboardPorts,
  purpose: string,
  row: DashboardRowName,
  fileId: string,
  expiresAt: number,
): Promise<string | null> => {
  const subject = [row.workspaceId, row.id, fileId, String(expiresAt)].join(
    DASHBOARD_INBOUND_TOKEN_SEPARATOR,
  )
  const signature = await ports.sign(`${purpose}${subject}`)
  return signature ? [subject, signature].join(DASHBOARD_INBOUND_TOKEN_SEPARATOR) : null
}

export const fileLinkOf = async (
  ports: DashboardPorts,
  row: DashboardRowName,
  file: DashboardLinkedFile,
  now: number,
): Promise<DashboardInboundDownloadLink | null> => {
  if (!ports.apiUrl) return null
  const expiresAt = now + DASHBOARD_INBOUND_DOWNLOAD_TTL_MS
  const token = await tokenFor(ports, DASHBOARD_INBOUND_TOKEN_PURPOSE, row, file.id, expiresAt)
  if (!token) return null
  const inline = showsInline(file.type)
    ? await tokenFor(ports, DASHBOARD_INBOUND_INLINE_PURPOSE, row, file.id, expiresAt)
    : null
  return {
    url: `${ports.apiUrl}${fillPath(API_PATHS.DASHBOARD_DOWNLOAD, { token })}`,
    inlineUrl: inline
      ? `${ports.apiUrl}${fillPath(API_PATHS.DASHBOARD_INLINE, { token: inline })}`
      : null,
    expiresAt,
  }
}

export const inboundDownloadLink = async (
  ports: DashboardPorts,
  row: DashboardInboundRow,
  file: DashboardInboundFile,
  now: number,
): Promise<DashboardInboundDownloadLink | null> =>
  file.state === DASHBOARD_INBOUND_FILE_STATES.STORED && file.key
    ? fileLinkOf(ports, row, { id: file.id, type: file.mimeType }, now)
    : null

const tokenNamed = async (
  ports: DashboardPorts,
  token: string,
  purpose: string,
): Promise<DashboardInboundDownloadToken | null> => {
  const parts = token.split(DASHBOARD_INBOUND_TOKEN_SEPARATOR)
  const [workspaceId = '', inboundId = '', attachmentId = '', until = '', signature = ''] = parts
  const shaped =
    parts.length === DASHBOARD_INBOUND_TOKEN_PARTS &&
    workspaceId !== '' &&
    inboundId !== '' &&
    attachmentId !== '' &&
    signature !== '' &&
    DASHBOARD_INBOUND_TOKEN_TIME.test(until)
  if (!shaped) return null
  const subject = [workspaceId, inboundId, attachmentId, until].join(
    DASHBOARD_INBOUND_TOKEN_SEPARATOR,
  )
  const expected = await ports.sign(`${purpose}${subject}`)
  if (!expected || !sameText(expected, signature)) return null
  return { workspaceId, inboundId, attachmentId, expiresAt: Number(until) }
}

const closed = (status: number): Response =>
  new Response(null, { status, headers: DASHBOARD_INBOUND_GONE_HEADERS })

const fileIn = (files: DashboardInboxFile[] | undefined, id: string): DashboardServedFile | null => {
  const file = files?.find((entry) => entry.id === id)
  return file?.key ? { filename: file.filename, key: file.key } : null
}

const heldFile = async (
  store: DashboardStore,
  { workspaceId, inboundId: id, attachmentId }: DashboardInboundDownloadToken,
): Promise<DashboardServedFile | null> => {
  if (id.startsWith(`${DASHBOARD_ID_PREFIXES.EMAIL}_`)) {
    const sent = await store.get(DASHBOARD_COLLECTIONS.INBOX_EMAILS, workspaceId, id)
    return fileIn(sent?.files, attachmentId)
  }
  if (id.startsWith(`${DASHBOARD_ID_PREFIXES.DRAFT}_`)) {
    const draft = await store.get(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, workspaceId, id)
    return fileIn(draft?.files, attachmentId)
  }
  const row = await store.get(DASHBOARD_COLLECTIONS.INBOUND, workspaceId, id)
  const file = row ? inboundFilesOf(row).find((entry) => entry.id === attachmentId) : undefined
  return file?.state === DASHBOARD_INBOUND_FILE_STATES.STORED && file.key
    ? { filename: file.filename, key: file.key }
    : null
}

const servedOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  token: string,
  purpose: string,
): Promise<DashboardInboundServed | Response> => {
  const named = await tokenNamed(ports, token, purpose)
  if (!named) return closed(DASHBOARD_INBOUND_MISSING_STATUS)
  if (named.expiresAt <= ports.now()) return closed(DASHBOARD_INBOUND_GONE_STATUS)
  const file = await heldFile(store, named)
  const kept = file ? await ports.files?.get(file.key) : null
  if (!file || !kept) return closed(DASHBOARD_INBOUND_MISSING_STATUS)
  return { filename: file.filename, body: kept.body, type: kept.type }
}

export const inboundDownloadResponse = async (
  store: DashboardStore,
  ports: DashboardPorts,
  token: string,
): Promise<Response> => {
  const served = await servedOf(store, ports, token, DASHBOARD_INBOUND_TOKEN_PURPOSE)
  if (served instanceof Response) return served
  return new Response(served.body, {
    headers: {
      ...DASHBOARD_INBOUND_DOWNLOAD_HEADERS,
      [DASHBOARD_CONTENT_TYPE_HEADER]: inboundMediaTypeOf(served.type),
      [DASHBOARD_CONTENT_DISPOSITION_HEADER]: inboundDispositionOf(
        served.filename,
        DASHBOARD_INBOUND_DISPOSITIONS.ATTACHMENT,
      ),
    },
  })
}

const joined = (chunks: Uint8Array[], size: number): DashboardBytes => {
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return bytes
}

const sniffed = async (body: DashboardFileBody): Promise<DashboardInboundSniffed> => {
  if (!(body instanceof ReadableStream)) return { head: body, body }
  const reader = body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (size < DASHBOARD_INBOUND_SNIFF_BYTES) {
    const part = await reader.read()
    if (part.done) break
    chunks.push(part.value)
    size += part.value.byteLength
  }
  const head = joined(chunks, size)
  return {
    head,
    body: new ReadableStream<Uint8Array>({
      start: (controller) => {
        if (head.byteLength > 0) controller.enqueue(head)
      },
      pull: async (controller) => {
        const part = await reader.read()
        if (part.done) controller.close()
        else controller.enqueue(part.value)
      },
      cancel: (reason) => reader.cancel(reason),
    }),
  }
}

export const inboundInlineResponse = async (
  store: DashboardStore,
  ports: DashboardPorts,
  token: string,
): Promise<Response> => {
  const served = await servedOf(store, ports, token, DASHBOARD_INBOUND_INLINE_PURPOSE)
  if (served instanceof Response) return served
  const read = await sniffed(served.body)
  const kind = imageKindOf(read.head)
  if (!kind) {
    if (read.body instanceof ReadableStream) await read.body.cancel().catch(() => undefined)
    return closed(DASHBOARD_INBOUND_KIND_STATUS)
  }
  return new Response(read.body, {
    headers: {
      ...DASHBOARD_INBOUND_DOWNLOAD_HEADERS,
      [DASHBOARD_CONTENT_TYPE_HEADER]: kind,
      [DASHBOARD_CONTENT_DISPOSITION_HEADER]: inboundDispositionOf(
        served.filename,
        DASHBOARD_INBOUND_DISPOSITIONS.INLINE,
      ),
    },
  })
}

const removedFile = (file: DashboardInboundFile): DashboardInboundFile => ({
  ...file,
  state: DASHBOARD_INBOUND_FILE_STATES.REMOVED,
  key: null,
  link: null,
  expiresAt: null,
  cause: null,
})

const keysDropped = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  ids: string[],
): Promise<void> => {
  if (ids.length === 0) return
  const keys = ids.map((id) => inboundFileKeyOf(row.workspaceId, row.id, id))
  await retried(ports, async () => ports.files?.remove(keys))
  await retried(ports, () => storageFreed(store, ports.now(), row.workspaceId, ids))
}

export const inboundFilesRemoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  ids: string[],
): Promise<DashboardInboundRow> => {
  const named = new Set(ids)
  const chosen = inboundFilesOf(row)
    .filter((file) => named.has(file.id) && file.state !== DASHBOARD_INBOUND_FILE_STATES.REMOVED)
    .map((file) => file.id)
  if (chosen.length === 0) return row
  await keysDropped(store, ports, row, chosen)
  const kept = await inboundFilesSettled(store, ports, row, {
    files: [],
    stored: [],
    change: (current, files) => {
      const attachments = files.map((file) => (named.has(file.id) ? removedFile(file) : file))
      const settled = !attachments.some(isWaiting) && !current.raw
      return {
        ...current,
        updatedAt: ports.now(),
        attachments,
        dueAt: settled ? null : (current.dueAt ?? null),
      }
    },
  })
  await keysDropped(store, ports, row, chosen)
  return kept
}

export const inboundEmailRemoved = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
): Promise<boolean> => {
  const ids = inboundFilesOf(row).map((file) => file.id)
  await keysDropped(store, ports, row, ids)
  const removed = await store.remove(DASHBOARD_COLLECTIONS.INBOUND, row.workspaceId, row.id)
  await Promise.all([
    keysDropped(store, ports, row, ids),
    retried(ports, () => inboundBodyFreed(store, ports.now(), row)),
  ])
  return removed
}

export const removeInboundFilesOf = async (
  ports: DashboardPorts,
  workspaceId: string,
): Promise<number> => (await ports.files?.removeUnder(inboundFilesPrefixOf(workspaceId))) ?? 0
