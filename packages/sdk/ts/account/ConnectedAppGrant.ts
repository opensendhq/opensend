export type ConnectedAppGrant = {
    workspaceId: string
    workspaceName: string | null
    permissions: Array<string>
    addressAllowlist: Array<string> | null
    domainAllowlist: Array<string> | null
    expiresAt: string | null
    updatedAt: string
}