export type ActiveWorkspaceResource = {
    object: 'workspace'
    id: string
    name: string | null
    slug: string | null
    email: string | null
    isOwner: boolean
    createdAt: string
}