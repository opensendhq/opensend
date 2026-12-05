import type { AutomationExitReasons } from '@/data/constants/Automations'

export type AutomationExitReason = AutomationExitReasons[keyof AutomationExitReasons]