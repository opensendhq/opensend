import type { MxFindingCode } from '@/ts/tools/MxFindingCode'
import type { RecordCheckSeverity } from '@/ts/tools/RecordCheckSeverity'

export type MxFindingResource = {
    code: MxFindingCode
    severity: RecordCheckSeverity
    message: string
    subject: string | null
    value: number | null
}