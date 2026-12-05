import type { AutomationDefinition } from '@/ts/automations/AutomationDefinition'
import type { AutomationSettings } from '@/ts/automations/AutomationSettings'
import type { SharedAutomationTemplate } from '@/ts/shared/SharedAutomationTemplate'

export type SharedAutomation = {
    definition: AutomationDefinition
    templates: Array<SharedAutomationTemplate>
    settings: AutomationSettings
}