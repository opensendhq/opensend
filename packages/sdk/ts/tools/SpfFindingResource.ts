import type { RecordCheckSeverity } from '@/ts/tools/RecordCheckSeverity'
import type { SpfFindingCode } from '@/ts/tools/SpfFindingCode'

export type SpfFindingResource = {
    code: SpfFindingCode
    severity: RecordCheckSeverity
    message: string
    subject: string | null
    value: number | null
}