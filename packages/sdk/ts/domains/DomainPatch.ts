import type { DomainDmarcPolicy } from '@/ts/domains/DomainDmarcPolicy'

export type DomainPatch = {
    catchAll?: boolean
    trackingHost?: string | null
    storageHost?: string | null
    dmarcPolicy?: DomainDmarcPolicy
    senderName?: string | null
    autodiscovery?: boolean
    aliasOf?: string | null
}