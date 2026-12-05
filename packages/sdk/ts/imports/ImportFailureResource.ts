import type { ImportFailureReason } from '@/ts/imports/ImportFailureReason'

export type ImportFailureResource = {
    id: string
    seq: number
    reason: ImportFailureReason
    subject: string | null
    sender: string | null
    messageId: string | null
    source: string | null
    bytes: number | null
    detail: string | null
    createdAt: string
}