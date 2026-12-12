import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'

export type DashboardFilterPair = [string, (value: string) => void]

export type DashboardTimePair = [TimeFilterValues, (value: TimeFilterValues) => void]
