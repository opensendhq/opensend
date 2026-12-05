import type { AutomationDurationWait } from '@/ts/automations/AutomationDurationWait'
import type { AutomationEventWait } from '@/ts/automations/AutomationEventWait'
import type { AutomationReplyWait } from '@/ts/automations/AutomationReplyWait'
import type { AutomationUntilWait } from '@/ts/automations/AutomationUntilWait'

export type AutomationWait =
    | AutomationDurationWait
    | AutomationUntilWait
    | AutomationEventWait
    | AutomationReplyWait