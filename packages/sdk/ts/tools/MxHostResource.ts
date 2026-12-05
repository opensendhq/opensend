import type { MxAddressResource } from '@/ts/tools/MxAddressResource'
import type { MxFindingResource } from '@/ts/tools/MxFindingResource'

export type MxHostResource = {
    preference: number
    exchange: string
    ttl: number | null
    aliasOf: string | null
    addresses: Array<MxAddressResource>
    provider: string | null
    findings: Array<MxFindingResource>
}