import type { AutomationEnrollmentSource } from '@/ts/automations/AutomationEnrollmentSource'
import type { AutomationEnrollmentStatus } from '@/ts/automations/AutomationEnrollmentStatus'
import type { AutomationExitReason } from '@/ts/automations/AutomationExitReason'
import type { AutomationTrigger } from '@/ts/automations/AutomationTrigger'
import type { ThreadAutomationMatch } from '@/ts/threads/ThreadAutomationMatch'
import type { ThreadAutomationMessage } from '@/ts/threads/ThreadAutomationMessage'
import type { ThreadAutomationRef } from '@/ts/threads/ThreadAutomationRef'
import type { ThreadAutomationStep } from '@/ts/threads/ThreadAutomationStep'

export type ThreadAutomationRunResource = {
    object: 'thread_automation_run'
    id: string
    automation: ThreadAutomationRef
    version: number | null
    status: AutomationEnrollmentStatus
    exitReason: AutomationExitReason | null
    source: AutomationEnrollmentSource
    startedAt: string
    finishedAt: string | null
    trigger: AutomationTrigger | null
    match: ThreadAutomationMatch | null
    messages: Array<ThreadAutomationMessage>
    steps: Array<ThreadAutomationStep>
}