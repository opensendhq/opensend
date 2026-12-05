import type { AutomationConditionKinds } from '@/data/constants/Automations'

import type { AutomationEmailField } from '@/ts/automations/AutomationEmailField'
import type { AutomationFieldOperator } from '@/ts/automations/AutomationFieldOperator'

export type AutomationEmailCondition = {
    kind: AutomationConditionKinds['EMAIL_MATCHES']
    field: AutomationEmailField
    operator: AutomationFieldOperator
    value: string
}