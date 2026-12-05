import type { DomainDeletedReason } from '@/ts/webhooks/DomainDeletedReason'

export type DomainDeletedEventData = {
    domainId: string
    domain: string
    reason: DomainDeletedReason
    deletedAt: string
}