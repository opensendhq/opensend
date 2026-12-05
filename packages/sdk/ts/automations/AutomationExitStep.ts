import type { AutomationStepKinds } from '@/data/constants/Automations'

export type AutomationExitStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['EXIT']
}