import type { AutomationTriggerKinds } from '@/data/constants/Automations'

import type { AutomationEmailMatch } from '@/ts/automations/AutomationEmailMatch'
import type { AutomationPropertyFilter } from '@/ts/automations/AutomationPropertyFilter'

export type AutomationEmailTrigger = {
    kind: AutomationTriggerKinds['EMAIL_RECEIVED']
    addresses: Array<string>
    domains: Array<string>
    senders?: Array<string>
    threadId: string | null
    match: AutomationEmailMatch
    filters: Array<AutomationPropertyFilter>
}