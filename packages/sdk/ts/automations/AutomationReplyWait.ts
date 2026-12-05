import type { AutomationWaitModes } from '@/data/constants/Automations'

import type { AutomationDuration } from '@/ts/automations/AutomationDuration'

export type AutomationReplyWait = {
    mode: AutomationWaitModes['REPLY']
    timeout: AutomationDuration
}