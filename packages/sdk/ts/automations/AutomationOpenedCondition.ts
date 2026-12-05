import type { AutomationConditionKinds } from '@/data/constants/Automations'

export type AutomationOpenedCondition = {
    kind: AutomationConditionKinds['EMAIL_OPENED']
    stepKey: string
}