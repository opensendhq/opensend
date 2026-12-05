import type { AutomationWaitModes } from '@/data/constants/Automations'

import type { AutomationDuration } from '@/ts/automations/AutomationDuration'

export type AutomationEventWait = {
    mode: AutomationWaitModes['EVENT']
    eventName: string
    timeout: AutomationDuration
}