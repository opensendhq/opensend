import type { ListOptions } from '@/ts/core/ListOptions'
import type { AutomationStatus } from '@/ts/automations/AutomationStatus'

export type AutomationListOptions = ListOptions & {
    status?: AutomationStatus
}