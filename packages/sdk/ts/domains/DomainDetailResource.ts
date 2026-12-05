import type { DomainDmarcResource } from '@/ts/domains/DomainDmarcResource'
import type { DomainRecordResource } from '@/ts/domains/DomainRecordResource'
import type { DomainResource } from '@/ts/domains/DomainResource'

export type DomainDetailResource = DomainResource & {
    addresses: Array<{ address: string, enabled: boolean }>
    records: Array<DomainRecordResource>
    dmarc: DomainDmarcResource | null
    autodiscoveryRecords: Array<DomainRecordResource>
}