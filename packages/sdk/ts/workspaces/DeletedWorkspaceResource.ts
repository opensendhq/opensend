export type DeletedWorkspaceResource = {
    object: 'workspace'
    id: string
    deleted: true
    activeWorkspaceId: string | null
}