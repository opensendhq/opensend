import type { AutomationStepKinds } from '@/data/constants/Automations'

export type AutomationRemoveStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['REMOVE_FROM_AUDIENCE']
    next: string | null
    audienceId: string
}