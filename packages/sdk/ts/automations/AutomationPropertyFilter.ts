import type { AutomationFieldOperator } from '@/ts/automations/AutomationFieldOperator'

export type AutomationPropertyFilter = {
    property: string
    operator: AutomationFieldOperator
    value: string
}