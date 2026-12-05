import type { RequestScope } from '@/ts/core/RequestScope'

export type AutomationStatsOptions = RequestScope & {
    since?: Date | string
    until?: Date | string
}