import type { AutomationStepKind } from '@/ts/automations/AutomationStepKind'

export type AutomationStepStats = {
    stepKey: string
    kind: AutomationStepKind
    entered: number
    waiting: number
    completed: number
    exited: number
    sent: number
    skipped: number
    failed: number
    yes: number
    no: number
    delivered: number
    opened: number
    clicked: number
    bounced: number
    complained: number
    unsubscribed: number
}