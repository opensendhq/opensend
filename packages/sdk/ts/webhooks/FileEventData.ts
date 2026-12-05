import type { FileDirection } from '@/ts/files/FileDirection'

export type FileEventData = {
    fileId: string
    filename: string
    mimeType: string
    sizeBytes: number
    direction: FileDirection
    to: string | null
    threadId: string | null
    messageId: string | null
    uploadedAt?: string
    deletedAt?: string
}