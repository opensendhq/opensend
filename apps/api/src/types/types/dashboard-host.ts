import type { DashboardServerSendings } from '#api/types/interfaces/dashboard-host'
import type { DashboardAskFileType } from '#api/types/types/dashboard-ask'

export type DashboardServerSending = DashboardServerSendings[keyof DashboardServerSendings]

export type DashboardHostReads = (
  type: DashboardAskFileType,
  bytes: Uint8Array,
) => Promise<string | null>
