import type { AutomationTriggerKinds } from '@/data/constants/Automations'

export type AutomationAudienceTrigger = {
    kind: AutomationTriggerKinds['AUDIENCE_JOINED']
    audienceId: string
    includeImported: boolean
}