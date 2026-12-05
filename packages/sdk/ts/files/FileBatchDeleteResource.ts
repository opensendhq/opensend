import type { FileKept } from '@/ts/files/FileKept'

export type FileBatchDeleteResource = {
    object: 'file_batch_delete'
    deleted: Array<string>
    kept: Array<FileKept>
    missing: Array<string>
}