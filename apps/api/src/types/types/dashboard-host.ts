import type { DashboardServerSendings } from '#api/types/interfaces/dashboard-host'

export type DashboardServerSending = DashboardServerSendings[keyof DashboardServerSendings]
