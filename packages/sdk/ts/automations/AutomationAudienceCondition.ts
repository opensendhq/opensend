import type { AutomationConditionKinds } from '@/data/constants/Automations'

export type AutomationAudienceCondition = {
    kind: AutomationConditionKinds['IN_AUDIENCE']
    audienceId: string
}