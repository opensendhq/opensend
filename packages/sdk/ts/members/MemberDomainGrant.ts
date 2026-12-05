import type { MemberAccess } from '@/ts/members/MemberAccess'

export type MemberDomainGrant = {
    domainId: string
    access?: MemberAccess
}