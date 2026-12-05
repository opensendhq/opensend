import type { DomainDmarcPolicy } from '@/ts/domains/DomainDmarcPolicy'
import type { DomainLogo } from '@/ts/domains/DomainLogo'
import type { DomainLogoRecordOutcome } from '@/ts/domains/DomainLogoRecordOutcome'

export type DomainLogoChangeResource = DomainLogo & {
    object: 'domain_logo'
    domainId: string
    domain: string
    dmarcPolicy: DomainDmarcPolicy | null
    records: DomainLogoRecordOutcome
    logoFromCertificate: boolean
}