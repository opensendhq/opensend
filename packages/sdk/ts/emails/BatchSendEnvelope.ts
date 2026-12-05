import type { BatchItemResource } from '@/ts/emails/BatchItemResource'

export type BatchSendEnvelope = { data: Array<BatchItemResource>, sent: number, failed: number }