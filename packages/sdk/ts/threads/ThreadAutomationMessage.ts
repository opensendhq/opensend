import type { ThreadAutomationRole } from '@/ts/threads/ThreadAutomationRole'

export type ThreadAutomationMessage = {
    id: string
    role: ThreadAutomationRole
    stepKey: string | null
    at: string
}