import type { ChatSort } from '@/ts/chats/ChatSort'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ChatListOptions = ListOptions & {
    q?: string
    sort?: ChatSort
}