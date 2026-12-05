import type { AutomationAudienceTrigger } from '@/ts/automations/AutomationAudienceTrigger'
import type { AutomationDateTrigger } from '@/ts/automations/AutomationDateTrigger'
import type { AutomationEmailTrigger } from '@/ts/automations/AutomationEmailTrigger'
import type { AutomationEventTrigger } from '@/ts/automations/AutomationEventTrigger'
import type { AutomationFormTrigger } from '@/ts/automations/AutomationFormTrigger'
import type { AutomationManualTrigger } from '@/ts/automations/AutomationManualTrigger'

export type AutomationTrigger =
    | AutomationAudienceTrigger
    | AutomationFormTrigger
    | AutomationEventTrigger
    | AutomationDateTrigger
    | AutomationManualTrigger
    | AutomationEmailTrigger