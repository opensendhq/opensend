import type { FileDirection } from '@/ts/files/FileDirection'
import type { FileUsage } from '@/ts/files/FileUsage'
import type { FileVisibility } from '@/ts/files/FileVisibility'

export type FileResource = {
    object: 'file'
    id: string
    filename: string
    mimeType: string
    sizeBytes: number
    direction: FileDirection
    threadId: string | null
    messageId: string | null
    deliveredTo: string | null
    usage: FileUsage | null
    deletable: boolean
    visibility: FileVisibility
    publicUrl: string | null
    createdAt: string
}