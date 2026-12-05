import type { FileUsage } from '@/ts/files/FileUsage'

export type FileKept = {
    id: string
    filename: string
    usage: FileUsage
    reason: string
}