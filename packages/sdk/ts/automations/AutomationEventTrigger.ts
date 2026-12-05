import type { AutomationTriggerKinds } from '@/data/constants/Automations'

import type { AutomationPropertyFilter } from '@/ts/automations/AutomationPropertyFilter'

export type AutomationEventTrigger = {
    kind: AutomationTriggerKinds['EVENT']
    eventName: string
    filters: Array<AutomationPropertyFilter>
}