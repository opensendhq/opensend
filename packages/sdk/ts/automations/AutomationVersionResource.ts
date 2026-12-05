import type { AutomationDefinition } from '@/ts/automations/AutomationDefinition'

export type AutomationVersionResource = {
    object: 'automation_version'
    id: string
    automationId: string
    version: number
    definition: AutomationDefinition
    current: boolean
    createdBy: string | null
    createdAt: string
}