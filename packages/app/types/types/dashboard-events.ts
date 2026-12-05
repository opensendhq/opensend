import type { DashboardApiEvent } from '@/types/types/dashboard-api'

export type DashboardEventSchema = NonNullable<DashboardApiEvent['schema']>

export type DashboardEventData = Record<string, unknown>
