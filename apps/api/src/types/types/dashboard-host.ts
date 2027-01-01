import type { DashboardMailRead, DashboardServerSendings } from '#api/types/interfaces/dashboard-host'
import type { DashboardAskFileType } from '#api/types/types/dashboard-ask'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

export type DashboardServerSending = DashboardServerSendings[keyof DashboardServerSendings]

export type DashboardHostReads = (
  type: DashboardAskFileType,
  bytes: Uint8Array,
) => Promise<string | null>

export type DashboardHostMailReads = (bytes: DashboardBytes) => Promise<DashboardMailRead | null>
