import type { InboxCategory } from '@/ts/threads/InboxCategory'

export type SenderCategoryResource = {
    object: 'sender_category'
    sender: string
    category: InboxCategory
    updatedAt: string
}