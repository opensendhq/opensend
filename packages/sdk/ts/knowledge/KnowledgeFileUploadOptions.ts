import type { FileUploadOptions } from '@/ts/files/FileUploadOptions'

export type KnowledgeFileUploadOptions = FileUploadOptions & {
    scope?: string
    title?: string
}