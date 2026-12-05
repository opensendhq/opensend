import type { AutomationPauseReason } from '@/ts/automations/AutomationPauseReason'

export type AutomationPausedEventData = {
    automationId: string
    reason: AutomationPauseReason
    detail: string
}