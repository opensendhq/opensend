import type { DomainRecordProblemResource } from '@/ts/domains/DomainRecordProblemResource'
import type { DomainRecordStatus } from '@/ts/domains/DomainRecordStatus'

export type DomainRecordResource = {
    type: string
    name: string
    value: string
    priority: number | null
    purpose: string | null
    status: DomainRecordStatus | null
    found: Array<string> | null
    problem: DomainRecordProblemResource | null
}