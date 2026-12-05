import type { RequestScope } from '@/ts/core/RequestScope'

export type AutomationAnalyticsOptions = RequestScope & {
    automationIds?: Array<string>
    since?: Date | string
    until?: Date | string
}