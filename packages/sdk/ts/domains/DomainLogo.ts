import type { DomainLogoCertificate } from '@/ts/domains/DomainLogoCertificate'
import type { DomainRecordResource } from '@/ts/domains/DomainRecordResource'

export type DomainLogo = {
    url: string | null
    record: DomainRecordResource | null
    certificate: DomainLogoCertificate | null
    matchesCertificate: boolean | null
}