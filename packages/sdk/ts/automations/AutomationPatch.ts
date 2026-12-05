import type { AutomationDefinition } from '@/ts/automations/AutomationDefinition'
import type { AutomationSettingsInput } from '@/ts/automations/AutomationSettingsInput'

export type AutomationPatch = {
    name?: string
    description?: string | null
    definition?: AutomationDefinition
    settings?: AutomationSettingsInput
    expectedUpdatedAt?: string
}