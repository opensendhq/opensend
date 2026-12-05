export type AcceptedInvitationResource = {
    object: 'invitation'
    id: string
    accepted: true
    workspaceId: string
    workspaceName: string
    addressesGranted: number
    domainsGranted: number
    activated: boolean
}