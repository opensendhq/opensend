export type WorkspaceResource = {
    object: 'workspace'
    id: string
    name: string
    slug: string | null
    email: string | null
    isOwner: boolean
    ownerId: string
    plan: string
    markUrl: string | null
    wordmarkUrl: string | null
    createdAt: string
}