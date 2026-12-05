import type { AutomationStatus } from '@/ts/automations/AutomationStatus'

export type ThreadAutomationRef = {
    id: string
    name: string
    status: AutomationStatus
}