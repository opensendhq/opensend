import type { RecordCheckStatus } from '@/ts/tools/RecordCheckStatus'
import type { SpfFindingResource } from '@/ts/tools/SpfFindingResource'
import type { SpfNodeResource } from '@/ts/tools/SpfNodeResource'
import type { SpfQualifier } from '@/ts/tools/SpfQualifier'
import type { SpfSenderResource } from '@/ts/tools/SpfSenderResource'

export type SpfReportResource = {
    object: 'spf_report'
    domain: string
    status: RecordCheckStatus
    record: string | null
    records: Array<string>
    strings: Array<string>
    length: number
    lookups: number
    lookupLimit: number
    voidLookups: number
    voidLimit: number
    allQualifier: SpfQualifier | null
    tree: SpfNodeResource | null
    senders: Array<SpfSenderResource>
    ipv4Addresses: number
    ipv6Ranges: number
    findings: Array<SpfFindingResource>
}