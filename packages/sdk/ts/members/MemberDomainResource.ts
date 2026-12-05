import type { MemberAccess } from '@/ts/members/MemberAccess'

export type MemberDomainResource = {
    domainId: string
    domain: string
    access: MemberAccess
}