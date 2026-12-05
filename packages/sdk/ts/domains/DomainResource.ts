import type { DomainAlias } from '@/ts/domains/DomainAlias'
import type { DomainDmarcPolicy } from '@/ts/domains/DomainDmarcPolicy'
import type { DomainLogo } from '@/ts/domains/DomainLogo'
import type { DomainSendingState } from '@/ts/domains/DomainSendingState'
import type { DomainStorage } from '@/ts/domains/DomainStorage'
import type { DomainTracking } from '@/ts/domains/DomainTracking'

export type DomainResource = {
    object: 'domain'
    id: string
    domain: string
    receiving: {
        verified: boolean
        verifiedAt: string | null
        catchAll: boolean
        lastCheckedAt: string | null
        error: string | null
    }
    sending: {
        status: DomainSendingState
        canSend: boolean
        checkedAt: string | null
        error: string | null
        note: string
    }
    tracking: DomainTracking
    storage: DomainStorage
    logo: DomainLogo
    dmarcPolicy: DomainDmarcPolicy | null
    autodiscovery: boolean
    senderName: string | null
    aliasOf: string | null
    aliases: Array<DomainAlias>
    createdAt: string
}