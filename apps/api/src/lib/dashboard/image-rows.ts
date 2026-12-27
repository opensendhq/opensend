import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_FONT_ADDRESS,
  DASHBOARD_HOSTED_EXTENSIONS,
  DASHBOARD_HOSTED_KIND_OF,
  DASHBOARD_HOSTED_KINDS,
  DASHBOARD_IMAGE_ATTEMPTS_MAX,
  DASHBOARD_IMAGE_FAULTS,
  DASHBOARD_IMAGE_ID_LENGTH,
  DASHBOARD_IMAGE_ID_SEPARATOR,
  DASHBOARD_IMAGE_KEY,
  DASHBOARD_IMAGE_KEY_SEPARATOR,
  DASHBOARD_IMAGE_LANES,
  DASHBOARD_IMAGE_LEASE_MS,
  DASHBOARD_IMAGE_ORIGINS,
  DASHBOARD_IMAGE_REASONS,
  DASHBOARD_IMAGE_RETRY_MS,
  DASHBOARD_IMAGE_STATUSES,
  DASHBOARD_IMAGE_TICK_MS,
  DASHBOARD_IMAGE_UPLOAD_MARK,
  DASHBOARD_IMAGES_PER_TICK,
} from '#api/constants/dashboard-images'
import { DASHBOARD_COLLECTIONS, DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { fileCopiesDropped } from '#api/lib/dashboard/file-copies'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { storageFreed, storageRoomOf, storageTaken } from '#api/lib/dashboard/storage'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { createLog } from '#api/lib/log'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardImageCopied,
  DashboardImageHost,
  DashboardImageRow,
  DashboardStoredFile,
} from '#api/types/interfaces/dashboard-images'
import type {
  DashboardBytes,
  DashboardHostedKind,
  DashboardHostedType,
  DashboardImageChange,
  DashboardImageOrigin,
  DashboardImageOutcome,
} from '#api/types/types/dashboard-images'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const imageHostOf = (ports: DashboardPorts): DashboardImageHost | null =>
  ports.files && ports.apiUrl ? { files: ports.files, origin: ports.apiUrl } : null

export const hostedAddress = (origin: string, key: string): string =>
  `${origin}${fillPath(API_PATHS.DASHBOARD_FILE, { key })}`

export const hostedPrefix = (origin: string): string => hostedAddress(origin, '')

export const imageIdOf = async (
  ports: DashboardPorts,
  workspaceId: string,
  source: string,
): Promise<string> => {
  const hash = await ports.hash(`${workspaceId}${DASHBOARD_IMAGE_ID_SEPARATOR}${source}`)
  return `${DASHBOARD_ID_PREFIXES.IMAGE}_${hash.slice(0, DASHBOARD_IMAGE_ID_LENGTH)}`
}

export const uploadIdOf = (
  ports: DashboardPorts,
  workspaceId: string,
  binary: string,
): Promise<string> => imageIdOf(ports, workspaceId, `${DASHBOARD_IMAGE_UPLOAD_MARK}${binary}`)

export const imageOriginOf = (row: DashboardImageRow): DashboardImageOrigin =>
  publicAddressOf(row.source) ? DASHBOARD_IMAGE_ORIGINS.ADDRESS : DASHBOARD_IMAGE_ORIGINS.UPLOAD

export const guessedKindOf = (address: string): DashboardHostedKind =>
  DASHBOARD_FONT_ADDRESS.test(address) ? DASHBOARD_HOSTED_KINDS.FONT : DASHBOARD_HOSTED_KINDS.IMAGE

export const hostedKindOfRow = (row: DashboardImageRow): DashboardHostedKind =>
  row.kind ?? (row.type ? DASHBOARD_HOSTED_KIND_OF[row.type] : DASHBOARD_HOSTED_KINDS.IMAGE)

export const pendingImage = (
  workspaceId: string,
  id: string,
  source: string,
  now: number,
  kind?: DashboardHostedKind,
): DashboardImageRow => ({
  id,
  workspaceId,
  createdAt: now,
  updatedAt: now,
  source,
  ...(kind ? { kind } : {}),
  status: DASHBOARD_IMAGE_STATUSES.PENDING,
  key: null,
  type: null,
  size: null,
  reason: null,
  attempts: 0,
  dueAt: now,
})

const hostedKeyOf = (id: string, type: DashboardHostedType): string =>
  `${id}${DASHBOARD_IMAGE_KEY_SEPARATOR}${DASHBOARD_HOSTED_EXTENSIONS[type]}`

export const storedImage = async (
  host: DashboardImageHost,
  id: string,
  type: DashboardHostedType,
  bytes: DashboardBytes,
): Promise<DashboardImageCopied> => {
  const key = hostedKeyOf(id, type)
  await host.files.put(key, bytes, type)
  return { ok: true, key, type, size: bytes.byteLength }
}

export const storedWithin = async (
  store: DashboardStore,
  ports: DashboardPorts,
  host: DashboardImageHost,
  workspaceId: string,
  id: string,
  type: DashboardHostedType,
  bytes: DashboardBytes,
): Promise<DashboardImageCopied | null> => {
  const entry = { id, key: hostedKeyOf(id, type), size: bytes.byteLength }
  const taken = () => storageTaken(store, ports.now(), workspaceId, entry)
  const { fits, fresh } = await taken()
  if (!fits) return null
  try {
    const copied = await storedImage(host, id, type, bytes)
    if (fresh || (await taken()).fits) return copied
    await host.files.remove([copied.key])
    return null
  } catch (cause) {
    if (fresh) await storageFreed(store, ports.now(), workspaceId, [id])
    throw cause
  }
}

export const uploadedImage = (
  workspaceId: string,
  id: string,
  name: string,
  kept: DashboardImageCopied,
  now: number,
): DashboardImageRow => ({
  ...pendingImage(workspaceId, id, name, now, DASHBOARD_HOSTED_KIND_OF[kept.type]),
  status: DASHBOARD_IMAGE_STATUSES.READY,
  key: kept.key,
  type: kept.type,
  size: kept.size,
  dueAt: null,
})

const fullImage = (): DashboardImageOutcome => ({
  ok: false,
  reason: DASHBOARD_IMAGE_REASONS[DASHBOARD_IMAGE_FAULTS.FULL],
})

const kept = async (
  store: DashboardStore,
  ports: DashboardPorts,
  host: DashboardImageHost,
  row: DashboardImageRow,
): Promise<DashboardImageOutcome> => {
  try {
    const room = await storageRoomOf(store, ports.now(), row.workspaceId)
    if (room <= 0) return fullImage()
    const got = await ports.download(row.source)
    if (!got.ok) return got
    if (got.bytes.byteLength > room) return fullImage()
    const { workspaceId, id } = row
    const copied = await storedWithin(store, ports, host, workspaceId, id, got.type, got.bytes)
    return copied ?? fullImage()
  } catch (cause) {
    log.error('image_copy_failed', { cause })
    return { ok: false, reason: DASHBOARD_IMAGE_REASONS[DASHBOARD_IMAGE_FAULTS.STORAGE] }
  }
}

const waitAfter = (attempts: number): number =>
  DASHBOARD_IMAGE_RETRY_MS[Math.min(attempts, DASHBOARD_IMAGE_RETRY_MS.length) - 1] ?? 0

export const copyImage = async (
  store: DashboardStore,
  ports: DashboardPorts,
  host: DashboardImageHost,
  row: DashboardImageRow,
  last: boolean,
): Promise<DashboardImageRow> => {
  const outcome = await kept(store, ports, host, row)
  const at = ports.now()
  const attempts = row.attempts + 1
  const full = !outcome.ok && outcome.reason === DASHBOARD_IMAGE_REASONS[DASHBOARD_IMAGE_FAULTS.FULL]
  const settled = last || full || attempts >= DASHBOARD_IMAGE_ATTEMPTS_MAX
  const change: DashboardImageChange = outcome.ok
    ? {
        kind: DASHBOARD_HOSTED_KIND_OF[outcome.type],
        status: DASHBOARD_IMAGE_STATUSES.READY,
        key: outcome.key,
        type: outcome.type,
        size: outcome.size,
        reason: null,
        attempts,
        dueAt: null,
      }
    : {
        status: settled ? DASHBOARD_IMAGE_STATUSES.FAILED : DASHBOARD_IMAGE_STATUSES.PENDING,
        key: null,
        type: null,
        size: null,
        reason: outcome.reason,
        attempts,
        dueAt: settled ? null : at + waitAfter(attempts),
      }
  const stored = await store.amend(DASHBOARD_COLLECTIONS.IMAGES, row.workspaceId, row.id, {
    at,
    set: change,
  })
  if (outcome.ok && !stored) {
    await host.files.remove([outcome.key])
    await storageFreed(store, ports.now(), row.workspaceId, [row.id])
  }
  if (!outcome.ok && settled) await storageFreed(store, ports.now(), row.workspaceId, [row.id])
  return stored ?? { ...row, ...change, updatedAt: at }
}

export const copyDueImages = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const host = imageHostOf(ports)
  if (!host) return 0
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.IMAGES,
    now,
    now + DASHBOARD_IMAGE_LEASE_MS,
    DASHBOARD_IMAGES_PER_TICK,
  )
  const left = await takeTurns(
    due,
    { lanes: DASHBOARD_IMAGE_LANES, until: now + DASHBOARD_IMAGE_TICK_MS, now: ports.now },
    async (row) => {
      if (row.status === DASHBOARD_IMAGE_STATUSES.PENDING) {
        await copyImage(store, ports, host, row, false)
        return
      }
      await store.adjust(DASHBOARD_COLLECTIONS.IMAGES, row.workspaceId, row.id, {
        at: now,
        set: { dueAt: null },
      })
    },
    ({ workspaceId }) => workspaceId,
  )
  await handBack(store, DASHBOARD_COLLECTIONS.IMAGES, left, ports.now)
  return due.length - left.length
}

export const servedImage = async (
  ports: DashboardPorts,
  key: string,
): Promise<DashboardStoredFile | null> => {
  if (!ports.files || !DASHBOARD_IMAGE_KEY.test(key)) return null
  const file = await ports.files.get(key)
  return file && Object.hasOwn(DASHBOARD_HOSTED_KIND_OF, file.type) ? file : null
}

export const hostedFilesDropped = async (
  ports: DashboardPorts,
  keys: readonly string[],
): Promise<void> => {
  if (keys.length === 0) return
  await ports.files?.remove([...keys])
  const host = imageHostOf(ports)
  if (host) await fileCopiesDropped(keys.map((key) => hostedAddress(host.origin, key)))
}

export const removeImagesOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
): Promise<number> => {
  const rows = await store.rows(DASHBOARD_COLLECTIONS.IMAGES, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const keys = rows.flatMap((row) => (row.key ? [row.key] : []))
  await hostedFilesDropped(ports, keys)
  return keys.length
}
