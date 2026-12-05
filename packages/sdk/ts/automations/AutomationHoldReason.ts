import type { AutomationHoldReasons } from '@/data/constants/Automations'

export type AutomationHoldReason = AutomationHoldReasons[keyof AutomationHoldReasons]