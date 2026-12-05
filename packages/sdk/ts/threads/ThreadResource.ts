import type { MessageResource } from '@/ts/common/MessageResource'

export type ThreadResource = {
    object: 'thread'
    id: string
    messages: Array<MessageResource>
    labels: Array<{ id: string, name: string, color: string }>
    messageCount: number
    hasUnread: boolean
    totalReplies: number
    deliveredTo: string | null
}