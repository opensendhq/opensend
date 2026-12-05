import type { AutomationStepKinds } from '@/data/constants/Automations'

import type { AutomationValue } from '@/ts/automations/AutomationValue'

export type AutomationFieldStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['UPDATE_FIELD']
    next: string | null
    field: string
    value: AutomationValue
}