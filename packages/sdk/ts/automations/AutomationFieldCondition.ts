import type { AutomationConditionKinds } from '@/data/constants/Automations'

import type { AutomationFieldOperator } from '@/ts/automations/AutomationFieldOperator'

export type AutomationFieldCondition = {
    kind: AutomationConditionKinds['FIELD']
    field: string
    operator: AutomationFieldOperator
    value: string
}