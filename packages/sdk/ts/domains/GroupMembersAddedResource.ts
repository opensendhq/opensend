import type { GroupMemberResource } from '@/ts/domains/GroupMemberResource'
import type { GroupMemberSkip } from '@/ts/domains/GroupMemberSkip'

export type GroupMembersAddedResource = {
    object: 'group_members'
    groupAddressId: string
    added: Array<GroupMemberResource>
    skipped: Array<GroupMemberSkip>
}