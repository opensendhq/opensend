import type { WebhookSignatureHeaders } from '@/ts/webhooks/WebhookSignatureHeaders'

export type VerifyWebhookProps = {
    payload: string
    headers: WebhookSignatureHeaders | Headers
    secret: string
    toleranceSeconds?: number
}