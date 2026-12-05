import type { DomainSendingState } from '@/ts/domains/DomainSendingState'

export type DomainSendingChangedEventData = {
    domainId: string
    domain: string
    previousState: DomainSendingState | null
    state: DomainSendingState | null
    changedAt: string
}