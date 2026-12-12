import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'

export type DashboardTopicLookups = Map<string, Promise<DashboardTopicRow | null>>
