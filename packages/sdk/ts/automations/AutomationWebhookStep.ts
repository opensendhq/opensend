import type { AutomationStepKinds } from '@/data/constants/Automations'

export type AutomationWebhookStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['WEBHOOK']
    next: string | null
    endpointId: string
}