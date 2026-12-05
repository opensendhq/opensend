import type { AutomationConditionKinds } from '@/data/constants/Automations'

export type AutomationEventCondition = {
    kind: AutomationConditionKinds['EVENT']
    eventName: string
    withinDays: number
}