import type { ImportChild } from '@/ts/imports/ImportChild'
import type { ImportCounts } from '@/ts/imports/ImportCounts'
import type { ImportFileInfo } from '@/ts/imports/ImportFileInfo'
import type { ImportFormat } from '@/ts/imports/ImportFormat'
import type { ImportOptions } from '@/ts/imports/ImportOptions'
import type { ImportRemote } from '@/ts/imports/ImportRemote'
import type { ImportStatus } from '@/ts/imports/ImportStatus'
import type { MailboxImportSource } from '@/ts/imports/MailboxImportSource'

export type ImportResource = {
    object: 'import'
    id: string
    source: MailboxImportSource
    remote: ImportRemote | null
    children: Array<ImportChild>
    addressId: string | null
    address: string
    status: ImportStatus
    options: Required<ImportOptions>
    files: Array<ImportFileInfo>
    formats: Array<ImportFormat>
    chunkBytes: number
    totalBytes: number
    processedBytes: number
    counts: ImportCounts
    labelsCreated: Array<string>
    labelsSkipped: Array<string>
    lastError: string | null
    uploadDeleted: boolean
    createdAt: string
    startedAt: string | null
    finishedAt: string | null
}