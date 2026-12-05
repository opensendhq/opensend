import type { ListOptions } from '@/ts/core/ListOptions'
import type { AutomationEnrollmentStatus } from '@/ts/automations/AutomationEnrollmentStatus'

export type AutomationEnrollmentListOptions = ListOptions & {
    status?: AutomationEnrollmentStatus
    stepKey?: string
    q?: string
}