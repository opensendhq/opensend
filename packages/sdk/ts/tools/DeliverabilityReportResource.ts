import type { DeliverabilityCheckResource } from '@/ts/tools/DeliverabilityCheckResource'
import type { DeliverabilityGrade } from '@/ts/tools/DeliverabilityGrade'

export type DeliverabilityReportResource = {
    object: 'deliverability_report'
    domain: string
    score: number
    grade: DeliverabilityGrade
    provider: string | null
    checks: Array<DeliverabilityCheckResource>
}