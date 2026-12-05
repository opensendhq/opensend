import type { AutomationStatuses } from '@/data/constants/Automations'

export type AutomationStatus = AutomationStatuses[keyof AutomationStatuses]