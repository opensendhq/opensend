import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_HEX_RADIX,
  DASHBOARD_LOG_SCOPE,
} from '#api/constants/dashboard'
import {
  DASHBOARD_CONTENT_DISPOSITION_HEADER,
  DASHBOARD_INBOUND_DOWNLOAD_HEADERS,
  DASHBOARD_INBOUND_DOWNLOAD_TTL_MS,
  DASHBOARD_INBOUND_EMAILS_PER_TICK,
  DASHBOARD_INBOUND_FAULTS,
  DASHBOARD_INBOUND_FILE_ID_PREFIX,
  DASHBOARD_INBOUND_FILE_MAX_BYTES,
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
  DASHBOARD_INBOUND_KEY_JOIN,
  DASHBOARD_INBOUND_KEY_ROOT,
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
  DASHBOARD_INBOUND_PERCENT,
  DASHBOARD_INBOUND_RETRY_MS,
  DASHBOARD_INBOUND_TICK_MS,
  DASHBOARD_INBOUND_TOKEN_PARTS,
  DASHBOARD_INBOUND_TOKEN_PURPOSE,
  DASHBOARD_INBOUND_TOKEN_SEPARATOR,
  DASHBOARD_INBOUND_TOKEN_TIME,
  DASHBOARD_INBOUND_TYPE,
  DASHBOARD_INBOUND_TYPE_FALLBACK,
  DASHBOARD_INBOUND_TYPE_PARAMETER,
  DASHBOARD_INBOUND_WAIT_MAX_MS,
  dashboardInboundDisposition,
} from '#api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { isSealed, sameText } from '#api/lib/dashboard/seal'
import { createLog } from '#api/lib/log'
import type {
  DashboardInboundRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'
import type {
  DashboardInboundBudget,
  DashboardInboundCopy,
  DashboardInboundDownloadLink,
  DashboardInboundDownloadToken,
  DashboardInboundFile,
  DashboardInboundFileMeta,
} from '#api/types/interfaces/dashboard-inbound'
import type { DashboardPlatformRoutedFile } from '#api/types/interfaces/dashboard-platform'
import type {
  DashboardInboundFault,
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

export const inboundFileKeyOf = (workspaceId: string, inboundId: string, fileId: string): string =>
  `${inboundFilesPrefixOf(workspaceId)}${[inboundId, fileId].join(DASHBOARD_INBOUND_KEY_JOIN)}`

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
  }))

const isWaiting = (file: DashboardInboundFile): boolean =>
  file.state === DASHBOARD_INBOUND_FILE_STATES.PENDING

const isOver = (file: DashboardInboundFile, now: number): boolean => (file.expiresAt ?? 0) <= now

export const inboundFileStateOf = (
  file: DashboardInboundFile,
  now: number,
): DashboardInboundFileState =>
  isWaiting(file) && isOver(file, now) ? DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT : file.state

export const inboundFileMetaOf = (file: DashboardInboundFile): DashboardInboundFileMeta => ({
  id: file.id,
  filename: file.filename,
  mimeType: file.mimeType,
  size: file.size,
})

export const inboundMediaTypeOf = (given: string): string => {
  const [named = ''] = given.split(DASHBOARD_INBOUND_TYPE_PARAMETER)
  const type = named.trim().toLowerCase()
  return DASHBOARD_INBOUND_TYPE.test(type) ? type : DASHBOARD_INBOUND_TYPE_FALLBACK
}

const percentOf = (letter: string): string =>
  `${DASHBOARD_INBOUND_PERCENT}${letter.charCodeAt(0).toString(DASHBOARD_HEX_RADIX).toUpperCase()}`

export const inboundDispositionOf = (filename: string): string => {
  const name =
    filename
      .replace(DASHBOARD_INBOUND_NAME_CONTROL, '')
      .replace(DASHBOARD_INBOUND_NAME_PATH, DASHBOARD_INBOUND_NAME_FILL)
      .trim()
      .slice(0, DASHBOARD_INBOUND_NAME_MAX) || DASHBOARD_INBOUND_NAME_FALLBACK
  const plain = name.replace(DASHBOARD_INBOUND_NAME_UNSAFE, DASHBOARD_INBOUND_NAME_FILL)
  try {
    const wide = encodeURIComponent(name).replace(DASHBOARD_INBOUND_NAME_RESERVED, percentOf)
    return dashboardInboundDisposition(plain, wide)
  } catch {
    return dashboardInboundDisposition(plain, null)
  }
}

const textOf = (given: unknown): string => (typeof given === 'string' ? given : '')

const sizeOf = (given: unknown): number =>
  typeof given === 'number' && Number.isFinite(given) && given > 0 ? Math.trunc(given) : 0

const entriesOf = (given: unknown): DashboardPlatformRoutedFile[] =>
  Array.isArray(given)
    ? given.filter(
        (entry): entry is DashboardPlatformRoutedFile => typeof entry === 'object' && entry !== null,
      )
    : []

const linkEndOf = (given: unknown, now: number): number => {
  const named = Date.parse(textOf(given))
  const end = Number.isFinite(named) ? named : now + DASHBOARD_INBOUND_LINK_LIFE_MS
  return Math.min(end, now + DASHBOARD_INBOUND_WAIT_MAX_MS)
}

const sealedLink = (ports: DashboardPorts, url: string): Promise<string> =>
  ports.vault ? ports.vault.seal(url) : Promise.resolve(url)

const openedLink = async (ports: DashboardPorts, link: string): Promise<string | null> => {
  if (!isSealed(link)) return link
  return ports.vault ? ports.vault.open(link) : null
}

export const inboundFilesFrom = async (
  ports: DashboardPorts,
  inboundId: string,
  given: unknown,
  now: number,
): Promise<DashboardInboundFile[]> => {
  const files: DashboardInboundFile[] = []
  let taken = 0
  for (const [index, entry] of entriesOf(given).slice(0, DASHBOARD_INBOUND_FILES_MAX).entries()) {
    const size = sizeOf(entry.size)
    const file: DashboardInboundFile = {
      id: inboundFileIdOf(inboundId, index),
      filename: textOf(entry.filename).slice(0, DASHBOARD_INBOUND_NAME_MAX),
      mimeType: textOf(entry.mimeType).slice(0, DASHBOARD_INBOUND_NAME_MAX),
      size,
      state: DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT,
      key: null,
      link: null,
      expiresAt: null,
      attempts: 0,
    }
    const fits =
      size <= DASHBOARD_INBOUND_FILE_MAX_BYTES &&
      taken + size <= DASHBOARD_INBOUND_FILES_MAX_BYTES
    const expiresAt = linkEndOf(entry.expiresAt, now)
    const url = textOf(entry.url)
    if (!fits) {
      files.push({ ...file, state: DASHBOARD_INBOUND_FILE_STATES.TOO_LARGE })
    } else if (ports.files && publicAddressOf(url) && expiresAt > now) {
      taken += size
      files.push({
        ...file,
        state: DASHBOARD_INBOUND_FILE_STATES.PENDING,
        link: await sealedLink(ports, url),
        expiresAt,
      })
    } else {
      files.push(file)
    }
  }
  return files
}

const waitAfter = (attempts: number): number =>
  attempts > 0
    ? (DASHBOARD_INBOUND_RETRY_MS[Math.min(attempts, DASHBOARD_INBOUND_RETRY_MS.length) - 1] ?? 0)
    : 0

export const inboundDueOf = (files: DashboardInboundFile[], now: number): number | null => {
  const waiting = files.filter(isWaiting)
  if (waiting.length === 0) return null
  return Math.min(
    ...waiting.map((file) => Math.min(now + waitAfter(file.attempts), file.expiresAt ?? now)),
  )
}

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

const dropped = (file: DashboardInboundFile): DashboardInboundFile => ({
  ...file,
  state: DASHBOARD_INBOUND_FILE_STATES.NOT_KEPT,
  link: null,
  expiresAt: null,
})

const attempted = async (
  ports: DashboardPorts,
  row: DashboardInboundRow,
  file: DashboardInboundFile,
  budget: DashboardInboundBudget,
): Promise<DashboardInboundCopy> => {
  const storage = ports.files
  const now = ports.now()
  if (!storage || isOver(file, now)) return { file: dropped(file), stored: null, skipped: false }
  if (now >= budget.until) return { file, stored: null, skipped: true }
  const key = inboundFileKeyOf(row.workspaceId, row.id, file.id)
  const timeoutMs = budget.capped
    ? Math.min(budget.timeoutMs, budget.until - now)
    : budget.timeoutMs
  const fault = await copied(ports, storage, key, file, timeoutMs)
  if (fault === null) {
    return {
      file: {
        ...file,
        state: DASHBOARD_INBOUND_FILE_STATES.STORED,
        key,
        link: null,
        expiresAt: null,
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

const inLanes = async (
  files: DashboardInboundFile[],
  lanes: number,
  work: (file: DashboardInboundFile) => Promise<DashboardInboundCopy>,
): Promise<DashboardInboundCopy[]> => {
  const copies: DashboardInboundCopy[] = []
  const waiting = [...files]
  const lane = async (): Promise<void> => {
    for (let file = waiting.shift(); file; file = waiting.shift()) {
      copies.push(await work(file))
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, lanes) }, lane))
  return copies
}

const chosenFor = (
  files: DashboardInboundFile[],
  budget: DashboardInboundBudget,
): DashboardInboundFile[] => {
  const chosen: DashboardInboundFile[] = []
  let taken = 0
  const waiting = files.filter(isWaiting).toSorted((left, right) => left.attempts - right.attempts)
  for (const file of waiting) {
    if (chosen.length >= budget.files || taken + file.size > budget.bytes) continue
    taken += file.size
    chosen.push(file)
  }
  return chosen
}

export const copyInboundFiles = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
  budget: DashboardInboundBudget,
): Promise<DashboardInboundRow> => {
  const files = inboundFilesOf(row)
  const chosen = chosenFor(files, budget)
  const work = (file: DashboardInboundFile): Promise<DashboardInboundCopy> =>
    attempted(ports, row, file, budget)
  const copies = await inLanes(chosen, budget.lanes, work)
  const changed = new Map(copies.map((copy) => [copy.file.id, copy.file]))
  const next = files.map((file) => changed.get(file.id) ?? file)
  const at = ports.now()
  const dueAt = copies.some((copy) => copy.skipped) ? at : inboundDueOf(next, at)
  const written = await store.adjust(DASHBOARD_COLLECTIONS.INBOUND, row.workspaceId, row.id, {
    at,
    set: { attachments: next, dueAt },
  })
  const stored = copies.flatMap((copy) => (copy.stored ? [copy.stored] : []))
  if (!written && stored.length > 0) await ports.files?.remove(stored)
  return { ...row, attachments: next, dueAt, updatedAt: at }
}

export const firstInboundCopy = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardInboundRow,
): Promise<DashboardInboundRow> => {
  if (!inboundFilesOf(row).some(isWaiting)) return row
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

export const inboundLeaseOf = (files: DashboardInboundFile[], now: number): number | null =>
  files.some(isWaiting) ? now + DASHBOARD_INBOUND_LEASE_MS : null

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

export const inboundDownloadLink = async (
  ports: DashboardPorts,
  row: DashboardInboundRow,
  file: DashboardInboundFile,
  now: number,
): Promise<DashboardInboundDownloadLink | null> => {
  if (file.state !== DASHBOARD_INBOUND_FILE_STATES.STORED || !file.key || !ports.apiUrl) return null
  const expiresAt = now + DASHBOARD_INBOUND_DOWNLOAD_TTL_MS
  const subject = [row.workspaceId, row.id, file.id, String(expiresAt)].join(
    DASHBOARD_INBOUND_TOKEN_SEPARATOR,
  )
  const signature = await ports.sign(`${DASHBOARD_INBOUND_TOKEN_PURPOSE}${subject}`)
  if (!signature) return null
  const token = [subject, signature].join(DASHBOARD_INBOUND_TOKEN_SEPARATOR)
  return {
    url: `${ports.apiUrl}${fillPath(API_PATHS.DASHBOARD_DOWNLOAD, { token })}`,
    expiresAt,
  }
}

const downloadTokenOf = async (
  ports: DashboardPorts,
  token: string,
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
  const expected = await ports.sign(`${DASHBOARD_INBOUND_TOKEN_PURPOSE}${subject}`)
  if (!expected || !sameText(expected, signature)) return null
  return { workspaceId, inboundId, attachmentId, expiresAt: Number(until) }
}

const closed = (status: number): Response =>
  new Response(null, { status, headers: DASHBOARD_INBOUND_GONE_HEADERS })

export const inboundDownloadResponse = async (
  store: DashboardStore,
  ports: DashboardPorts,
  token: string,
): Promise<Response> => {
  const named = await downloadTokenOf(ports, token)
  if (!named) return closed(DASHBOARD_INBOUND_MISSING_STATUS)
  if (named.expiresAt <= ports.now()) return closed(DASHBOARD_INBOUND_GONE_STATUS)
  const row = await store.get(DASHBOARD_COLLECTIONS.INBOUND, named.workspaceId, named.inboundId)
  const file = row
    ? inboundFilesOf(row).find((entry) => entry.id === named.attachmentId)
    : undefined
  const kept =
    file?.state === DASHBOARD_INBOUND_FILE_STATES.STORED && file.key
      ? await ports.files?.get(file.key)
      : null
  if (!file || !kept) return closed(DASHBOARD_INBOUND_MISSING_STATUS)
  return new Response(kept.body, {
    headers: {
      ...DASHBOARD_INBOUND_DOWNLOAD_HEADERS,
      [DASHBOARD_CONTENT_TYPE_HEADER]: inboundMediaTypeOf(kept.type),
      [DASHBOARD_CONTENT_DISPOSITION_HEADER]: inboundDispositionOf(file.filename),
    },
  })
}

export const removeInboundFilesOf = async (
  ports: DashboardPorts,
  workspaceId: string,
): Promise<number> => (await ports.files?.removeUnder(inboundFilesPrefixOf(workspaceId))) ?? 0
