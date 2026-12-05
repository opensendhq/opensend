import type { ChatMessageOrder } from '@/ts/chats/ChatMessageOrder'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ChatMessageListOptions = ListOptions & {
    order?: ChatMessageOrder
}