import type { AutomationStep } from '@/ts/automations/AutomationStep'
import type { AutomationTrigger } from '@/ts/automations/AutomationTrigger'

export type AutomationDefinition = {
    trigger: AutomationTrigger | null
    entry: string | null
    steps: Array<AutomationStep>
}