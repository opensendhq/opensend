import type { SentEmailResource } from '@/ts/emails/SentEmailResource'

export type BatchItemResource =
    | { index: number, status: 'ok', email: SentEmailResource }
    | { index: number, status: 'error', error: { type: string, code: string, message: string, param?: string } }