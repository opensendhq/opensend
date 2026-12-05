import type { DomainDmarcStage } from '@/ts/domains/DomainDmarcStage'

export type DomainDmarcResource = {
    stage: DomainDmarcStage
    record: string | null
    issues: Array<string>
    alignmentPossible: boolean
    caveat: string
}