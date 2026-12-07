import { DASHBOARD_HOST_NONE } from '#api/constants/dashboard-host'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardHost } from '#api/types/interfaces/dashboard-host'

const hosts = new WeakMap<DashboardStore, DashboardHost>()

export const dashboardHostOf = (store: DashboardStore): DashboardHost =>
  hosts.get(store) ?? DASHBOARD_HOST_NONE

export const noteDashboardHost = (store: DashboardStore, host: DashboardHost): void => {
  hosts.set(store, host)
}
