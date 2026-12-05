import type { AutomationDefinition } from '@/ts/automations/AutomationDefinition'

export type AutomationStarterResource = {
    object: 'automation_starter'
    slug: string
    name: string
    description: string
    definition: AutomationDefinition
}