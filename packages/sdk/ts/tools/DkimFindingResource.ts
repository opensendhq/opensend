import type { DkimFindingCode } from '@/ts/tools/DkimFindingCode'
import type { RecordCheckSeverity } from '@/ts/tools/RecordCheckSeverity'

export type DkimFindingResource = {
    code: DkimFindingCode
    severity: RecordCheckSeverity
    message: string
    subject: string | null
    value: number | null
}