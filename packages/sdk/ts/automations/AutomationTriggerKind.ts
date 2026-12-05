import type { AutomationTriggerKinds } from '@/data/constants/Automations'

export type AutomationTriggerKind = AutomationTriggerKinds[keyof AutomationTriggerKinds]