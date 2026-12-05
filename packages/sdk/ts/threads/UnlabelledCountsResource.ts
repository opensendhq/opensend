import type { InboxCategoryCountResource } from '@/ts/threads/InboxCategoryCountResource'

export type UnlabelledCountsResource = {
    count: number
    unread: number
    categories: Array<InboxCategoryCountResource>
}