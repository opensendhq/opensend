import type { DomainLogoMarkKind } from '@/ts/domains/DomainLogoMarkKind'

export type DomainLogoCertificate = {
    url: string
    mark: DomainLogoMarkKind
    expiresAt: string | null
    domains: Array<string>
    issuer: string | null
}