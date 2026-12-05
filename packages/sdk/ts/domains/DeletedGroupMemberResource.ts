export type DeletedGroupMemberResource = {
    object: 'group_member'
    id: string
    groupAddressId: string
    address: string
    deleted: true
}