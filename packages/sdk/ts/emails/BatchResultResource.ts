import type { BatchItemResource } from '@/ts/emails/BatchItemResource'

export type BatchResultResource = {
    items: Array<BatchItemResource>
    sent: number
    failed: number
}