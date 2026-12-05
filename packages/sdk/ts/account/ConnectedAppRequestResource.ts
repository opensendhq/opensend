export type ConnectedAppRequestResource = {
    object: 'connected_app_request'
    id: string
    clientId: string
    workspaceId: string
    requestId: string | null
    method: string
    path: string
    status: number
    errorCode: string | null
    durationMs: number
    userAgent: string | null
    createdAt: string
}