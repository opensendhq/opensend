import type { AutomationConditionKinds } from '@/data/constants/Automations'

export type AutomationClickedCondition = {
    kind: AutomationConditionKinds['EMAIL_CLICKED']
    stepKey: string
}