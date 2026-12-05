import type { AutomationTriggerKinds } from '@/data/constants/Automations'

import type { AutomationDateField } from '@/ts/automations/AutomationDateField'

export type AutomationDateTrigger = {
    kind: AutomationTriggerKinds['DATE']
    field: AutomationDateField
    audienceId: string
    offsetDays: number
}