import type { AutomationTriggerKinds } from '@/data/constants/Automations'

export type AutomationManualTrigger = {
    kind: AutomationTriggerKinds['MANUAL']
}