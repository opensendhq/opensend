import type { AutomationDefinition } from '@/ts/automations/AutomationDefinition'
import type { AutomationSettingsInput } from '@/ts/automations/AutomationSettingsInput'

export type AutomationCreate = {
    name: string
    description?: string | null
    starter?: string
    definition?: AutomationDefinition
    settings?: AutomationSettingsInput
}