import type { DashboardExtras } from '#api/types/interfaces/dashboard'

export const DASHBOARD_COUNTS_FIELD: string = 'counts'

export const DASHBOARD_COUNTED_AT_FIELD: string = 'counted.at'

export const DASHBOARD_COUNT_MONTHS: number = 12

export const DASHBOARD_COUNT_MONTH: string = 'm'

export const DASHBOARD_STRETCH: string = 's'

export const DASHBOARD_STRETCH_JOIN: string = '_'

export const DASHBOARD_STRETCH_SHAPE: RegExp = /^s(\d+)_(\d+)_(\d+)$/

export const DASHBOARD_STRETCH_BEFORE: string = 's0_0_0'

export const DASHBOARD_NO_EXTRAS: DashboardExtras = { emails: 0, cost: 0 }
