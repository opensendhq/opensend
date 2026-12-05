import type { ListOptions } from '@/ts/core/ListOptions'
import type { ImportHistoryStatus } from '@/ts/imports/ImportHistoryStatus'
import type { MailboxImportSource } from '@/ts/imports/MailboxImportSource'

export type ImportListOptions = ListOptions & {
    addressId?: string
    source?: MailboxImportSource
    status?: ImportHistoryStatus
    search?: string
}