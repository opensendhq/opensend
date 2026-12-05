import type { AutomationPauseReasons } from '@/data/constants/Automations'

export type AutomationPauseReason = AutomationPauseReasons[keyof AutomationPauseReasons]