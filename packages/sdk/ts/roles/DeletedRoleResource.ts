export type DeletedRoleResource = {
    object: 'role'
    id: string
    deleted: true
    reassigned: number
    keysReassigned: number
}