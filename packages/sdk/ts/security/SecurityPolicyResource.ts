export type SecurityPolicyResource = {
    object: 'security_policy'
    workspaceId: string | null
    workspaceName: string | null
    requireTwoFactor: boolean
    myTwoFactorEnabled: boolean
    twoFactorSatisfied: boolean
}