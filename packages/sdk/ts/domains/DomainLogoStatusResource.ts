import type { DomainDmarcPolicy } from '@/ts/domains/DomainDmarcPolicy'
import type { DomainLogo } from '@/ts/domains/DomainLogo'
import type { DomainParentDmarc } from '@/ts/domains/DomainParentDmarc'

export type DomainLogoStatusResource = DomainLogo & {
    object: 'domain_logo'
    domainId: string
    domain: string
    dmarcPolicy: DomainDmarcPolicy | null
    published: {
        found: boolean
        ours: boolean
        value: string | null
    }
    parentDmarc: DomainParentDmarc | null
}