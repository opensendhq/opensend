import type { InboxCategory } from '@/ts/threads/InboxCategory'

export type InboxCategoryCountResource = {
    category: InboxCategory
    count: number
    unread: number
}