import type { ListOptions } from '@/ts/core/ListOptions'
import type { InboxCategory } from '@/ts/threads/InboxCategory'
import type { ThreadSort } from '@/ts/threads/ThreadSort'

export type ThreadListOptions = ListOptions & {
    folder?: string
    query?: string
    labelIds?: string | Array<string>
    sort?: ThreadSort
    dateFrom?: Date | string
    dateTo?: Date | string
    fromContacts?: boolean
    semantic?: boolean
    category?: InboxCategory
    address?: string
}