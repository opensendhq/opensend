export type RevokedConnectedAppResource = {
    object: 'connected_app'
    clientId: string
    revoked: true
    tokensRevoked: number
}