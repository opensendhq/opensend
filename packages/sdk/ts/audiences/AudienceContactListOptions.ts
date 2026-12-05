import type { AudienceMemberSort } from '@/ts/audiences/AudienceMemberSort'
import type { AudienceMemberStatus } from '@/ts/audiences/AudienceMemberStatus'
import type { ContactSource } from '@/ts/contacts/ContactSource'
import type { ListOptions } from '@/ts/core/ListOptions'

export type AudienceContactListOptions = ListOptions & {
    q?: string
    source?: ContactSource
    sort?: AudienceMemberSort
    statuses?: Array<AudienceMemberStatus>
    inactiveDays?: number
}