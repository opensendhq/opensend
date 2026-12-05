import type { RequestScope } from '@/ts/core/RequestScope'

export type FileUploadOptions = RequestScope & {
    filename: string
    contentType?: string
    timeoutMs?: number
}