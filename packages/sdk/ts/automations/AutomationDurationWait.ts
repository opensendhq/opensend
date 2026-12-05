import type { AutomationWaitModes } from '@/data/constants/Automations'

import type { AutomationDurationUnit } from '@/ts/automations/AutomationDurationUnit'

export type AutomationDurationWait = {
    mode: AutomationWaitModes['DURATION']
    amount: number
    unit: AutomationDurationUnit
}