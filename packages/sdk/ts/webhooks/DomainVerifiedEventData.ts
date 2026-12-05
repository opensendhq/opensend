import type { DomainSendingState } from '@/ts/domains/DomainSendingState'

export type DomainVerifiedEventData = {
    domainId: string
    domain: string
    verifiedAt: string
    records: Record<string, string> | null
    sendingState: DomainSendingState | null
}