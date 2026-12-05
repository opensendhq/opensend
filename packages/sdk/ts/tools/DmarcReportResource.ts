import type { DomainDmarcStage } from '@/ts/domains/DomainDmarcStage'

export type DmarcReportResource = {
    object: 'dmarc_report'
    domain: string
    record: string | null
    inheritedFrom: string | null
    tags: Record<string, string>
    stage: DomainDmarcStage
    issues: Array<string>
}