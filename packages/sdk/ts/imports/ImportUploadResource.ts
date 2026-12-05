import type { ImportStatus } from '@/ts/imports/ImportStatus'

export type ImportUploadResource = {
    object: 'import_upload'
    id: string
    status: ImportStatus
    received: Array<Array<number>>
}