import type { AutomationWaitModes } from '@/data/constants/Automations'

export type AutomationUntilWait = {
    mode: AutomationWaitModes['UNTIL']
    weekdays: Array<number>
    hour: number
    minute: number
}