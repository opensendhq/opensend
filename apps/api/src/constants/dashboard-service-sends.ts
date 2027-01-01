import type { DashboardServiceRoom } from '#api/types/interfaces/dashboard'

export const DASHBOARD_SENDS_KNOWN_MAX: number = 10_000

export const DASHBOARD_SENDS_OPEN_MAX: number = 10_000

export const DASHBOARD_SENDS_OPEN_MS: number = 93_600_000

export const DASHBOARD_SENDS_TRIES: number = 3

export const DASHBOARD_SENDS_REST_MS: number = 600_000

export const DASHBOARD_SENDS_LEASE_MS: number = 600_000

export const DASHBOARD_SENDS_REPORT_MS: number = 20_000

export const DASHBOARD_SENDS_REACHED_MS: number = 10_000

export const DASHBOARD_SENDS_FRESH_MS: number = 480_000

export const DASHBOARD_SENDS_SILENT_MAX: number = 3

export const DASHBOARD_SENDS_QUIET_MS: number = 30_000

export const DASHBOARD_SENDS_SLOW_MS: number = 5_000

export const DASHBOARD_SENDS_LIKE_MS: number = 3_600_000

export const DASHBOARD_SENDS_SKEW_MS: number = 60_000

export const DASHBOARD_SERVICE_ROOM_ENDLESS: DashboardServiceRoom = {
  left: Number.POSITIVE_INFINITY,
  waitsFor: '',
}

export const DASHBOARD_SENDS_UNCONNECTED: string =
  'Sending is not connected on this server right now.'

export const DASHBOARD_SENDS_UNSURE_DETAIL: string =
  'The sending service did not answer, so it is not certain that it took this email.'
