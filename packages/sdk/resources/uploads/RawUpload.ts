import type { FileUploadOptions, RawBody } from '@/ts'

import type { Transport } from '@/core'

import { CLIENT_MESSAGES, DEFAULTS } from '@/data/runtime'

export const UploadName = (options: FileUploadOptions): string => {
    const filename = typeof options?.filename === 'string' ? options.filename.trim() : ''

    if (!filename) throw new Error(CLIENT_MESSAGES.FILENAME_REQUIRED)

    return filename
}

export const UploadType = (data: RawBody, options: FileUploadOptions): string | undefined => {
    if (options.contentType) return options.contentType

    return typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined
}

export const UploadTimeout = (transport: Transport, options: FileUploadOptions): number => {
    if (options.timeoutMs !== undefined) return options.timeoutMs

    return transport.timeoutMs > 0 ? Math.max(transport.timeoutMs, DEFAULTS.UPLOAD_TIMEOUT_MS) : transport.timeoutMs
}