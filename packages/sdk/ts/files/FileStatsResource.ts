import type { FileAddressCount } from '@/ts/files/FileAddressCount'
import type { FileCount } from '@/ts/files/FileCount'
import type { FileDayCount } from '@/ts/files/FileDayCount'
import type { FileLinkCount } from '@/ts/files/FileLinkCount'
import type { FileTypeCount } from '@/ts/files/FileTypeCount'
import type { FileUploadStorage } from '@/ts/files/FileUploadStorage'

export type FileStatsResource = {
    object: 'file_stats'
    totals: FileCount
    received: FileCount
    sent: FileCount
    uploaded: FileCount
    types: Array<FileTypeCount>
    byDay: Array<FileDayCount>
    addresses: Array<FileAddressCount>
    links: FileLinkCount
    uploadStorage: FileUploadStorage
}