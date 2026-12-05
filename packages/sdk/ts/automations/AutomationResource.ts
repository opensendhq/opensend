import type { AutomationCounts } from '@/ts/automations/AutomationCounts'
import type { AutomationPauseReason } from '@/ts/automations/AutomationPauseReason'
import type { AutomationStatus } from '@/ts/automations/AutomationStatus'
import type { AutomationTriggerKind } from '@/ts/automations/AutomationTriggerKind'

export type AutomationResource = {
    object: 'automation'
    id: string
    name: string
    description: string | null
    status: AutomationStatus
    triggerKind: AutomationTriggerKind | null
    stepCount: number
    emailCount: number
    hasUnpublishedChanges: boolean
    publishedVersion: number | null
    pausedReason: AutomationPauseReason | null
    lastError: string | null
    counts: AutomationCounts
    createdBy: string | null
    publishedAt: string | null
    pausedAt: string | null
    archivedAt: string | null
    createdAt: string
    updatedAt: string
}