import type { AutomationDurationUnit } from '@/ts/automations/AutomationDurationUnit'

export type AutomationDuration = {
    amount: number
    unit: AutomationDurationUnit
}