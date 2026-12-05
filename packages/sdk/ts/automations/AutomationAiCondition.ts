import type { AutomationConditionKinds } from '@/data/constants/Automations'

export type AutomationAiCondition = {
    kind: AutomationConditionKinds['AI_CHECK']
    question: string
}