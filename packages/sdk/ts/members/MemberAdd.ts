import type { MemberAccess } from '@/ts/members/MemberAccess'

export type MemberAdd = {
    email: string
    roleId: string
    addressIds?: Array<string>
    domainIds?: Array<string>
    access?: MemberAccess
}