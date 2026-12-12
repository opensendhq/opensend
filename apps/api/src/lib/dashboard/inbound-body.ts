import {
  DASHBOARD_INBOUND_BODY_CAUSES,
  DASHBOARD_INBOUND_BODY_REASONS,
} from '#api/constants/dashboard-inbound'
import { storageFreed, storageKeptMany, storageRoomOf } from '#api/lib/dashboard/storage'
import type { DashboardInboundRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardInboundBody } from '#api/types/interfaces/dashboard-inbound'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'

const bytesOf = (value: string | null): number =>
  value ? new TextEncoder().encode(value).byteLength : 0

export const inboundBodyBytesOf = (text: string | null, html: string | null): number =>
  bytesOf(text) + bytesOf(html)

export const inboundBodyOf = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  text: string | null,
  html: string | null,
): Promise<DashboardInboundBody> => {
  const size = inboundBodyBytesOf(text, html)
  if (size === 0 || size <= (await storageRoomOf(store, now, workspaceId))) {
    return { text, html, cause: null }
  }
  return { text: null, html: null, cause: DASHBOARD_INBOUND_BODY_CAUSES.STORAGE_FULL }
}

export const inboundBodyEntriesOf = (row: DashboardInboundRow): DashboardStorageEntry[] => {
  const size = inboundBodyBytesOf(row.text, row.html)
  return row.bodyCause || size === 0 ? [] : [{ id: row.id, key: '', size }]
}

export const inboundBodyCounted = (
  store: DashboardStore,
  now: number,
  row: DashboardInboundRow,
): Promise<number> => storageKeptMany(store, now, row.workspaceId, inboundBodyEntriesOf(row))

export const inboundBodyFreed = (
  store: DashboardStore,
  now: number,
  row: DashboardInboundRow,
): Promise<number> => storageFreed(store, now, row.workspaceId, [row.id])

export const inboundBodyReasonOf = (row: DashboardInboundRow): string | null =>
  row.bodyCause ? DASHBOARD_INBOUND_BODY_REASONS[row.bodyCause] : null
