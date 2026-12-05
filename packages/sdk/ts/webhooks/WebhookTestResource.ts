export type WebhookTestResource = {
    object: 'webhook_test'
    id: string
    delivery: {
        status: string
        responseCode: number | null
        durationMs: number | null
        error: string | null
    } | null
}