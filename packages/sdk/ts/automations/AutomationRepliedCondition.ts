import type { AutomationConditionKinds } from '@/data/constants/Automations'

export type AutomationRepliedCondition = {
    kind: AutomationConditionKinds['REPLIED']
}