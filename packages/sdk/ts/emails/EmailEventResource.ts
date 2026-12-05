export type EmailEventResource = {
    object: 'event'
    id: string
    type: string
    data: Record<string, unknown>
    createdAt: string
}