import type { DkimFindingResource } from '@/ts/tools/DkimFindingResource'
import type { DkimKeyResource } from '@/ts/tools/DkimKeyResource'
import type { RecordCheckStatus } from '@/ts/tools/RecordCheckStatus'

export type DkimReportResource = {
    object: 'dkim_report'
    domain: string
    selector: string | null
    probed: Array<string>
    status: RecordCheckStatus
    keys: Array<DkimKeyResource>
    findings: Array<DkimFindingResource>
}