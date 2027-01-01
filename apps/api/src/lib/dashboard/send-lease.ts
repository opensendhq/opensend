import { DASHBOARD_SENDS_LEASE_MS } from '#api/constants/dashboard-service-sends'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'

export const sendLeaseOf = (
  { heldSchedule }: Pick<DashboardPorts, 'heldSchedule'>,
  usual: number,
): number => (heldSchedule ? Math.max(usual, DASHBOARD_SENDS_LEASE_MS) : usual)
