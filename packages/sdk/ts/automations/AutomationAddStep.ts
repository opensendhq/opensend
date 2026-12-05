import type { AutomationStepKinds } from '@/data/constants/Automations'

export type AutomationAddStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['ADD_TO_AUDIENCE']
    next: string | null
    audienceId: string
}