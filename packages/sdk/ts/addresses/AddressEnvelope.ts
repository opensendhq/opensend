import type { AddressResource } from '@/ts/addresses/AddressResource'
import type { SendableDomainResource } from '@/ts/addresses/SendableDomainResource'

export type AddressEnvelope = {
    unrestricted: boolean
    data: Array<AddressResource>
    domains: Array<SendableDomainResource>
    hasMore?: boolean
    nextCursor?: string | null
}