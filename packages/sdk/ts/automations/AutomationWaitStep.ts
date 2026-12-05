import type { AutomationStepKinds } from '@/data/constants/Automations'

import type { AutomationWait } from '@/ts/automations/AutomationWait'

export type AutomationWaitStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['WAIT']
    next: string | null
    wait: AutomationWait
}