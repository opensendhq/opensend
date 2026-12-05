import type { AutomationRunEvents } from '@/data/constants/Automations'

export type AutomationRunEvent = AutomationRunEvents[keyof AutomationRunEvents]