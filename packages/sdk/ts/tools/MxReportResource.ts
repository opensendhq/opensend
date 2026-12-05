import type { MxFindingResource } from '@/ts/tools/MxFindingResource'
import type { MxHostResource } from '@/ts/tools/MxHostResource'
import type { MxImplicitResource } from '@/ts/tools/MxImplicitResource'
import type { RecordCheckStatus } from '@/ts/tools/RecordCheckStatus'

export type MxReportResource = {
    object: 'mx_report'
    domain: string
    status: RecordCheckStatus
    hosts: Array<MxHostResource>
    nullMx: boolean
    implicit: MxImplicitResource | null
    provider: string | null
    findings: Array<MxFindingResource>
}