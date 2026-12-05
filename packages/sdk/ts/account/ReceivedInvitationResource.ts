export type ReceivedInvitationResource = {
    object: 'invitation'
    id: string
    workspaceId: string
    workspaceName: string
    roleName: string
    inviterName: string | null
    addresses: number
    expiresAt: string
    createdAt: string
}