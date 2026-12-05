import type { AutomationEmailMatch } from '@/ts/automations/AutomationEmailMatch'
import type { AutomationPropertyFilter } from '@/ts/automations/AutomationPropertyFilter'

export type ThreadAutomationMatch = {
    to: string
    from: string
    reply: boolean
    address: string | null
    domain: string | null
    sender: string | null
    thread: boolean
    match: AutomationEmailMatch
    filters: Array<AutomationPropertyFilter>
}