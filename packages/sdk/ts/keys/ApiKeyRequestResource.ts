export type ApiKeyRequestResource = {
    object: 'api_key_request'
    id: string
    keyId: string
    keyName: string
    requestId: string | null
    method: string
    path: string
    status: number
    errorCode: string | null
    durationMs: number
    ip: string | null
    userAgent: string | null
    createdAt: string
}