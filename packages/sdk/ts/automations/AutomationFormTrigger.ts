import type { AutomationTriggerKinds } from '@/data/constants/Automations'

export type AutomationFormTrigger = {
    kind: AutomationTriggerKinds['FORM_SUBMITTED']
    formId: string
}