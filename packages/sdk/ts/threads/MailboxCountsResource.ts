import type { AddressCountResource } from '@/ts/threads/AddressCountResource'
import type { FolderCountResource } from '@/ts/threads/FolderCountResource'
import type { InboxCategoryCountResource } from '@/ts/threads/InboxCategoryCountResource'
import type { LabelCountResource } from '@/ts/threads/LabelCountResource'
import type { TeamCountsResource } from '@/ts/threads/TeamCountsResource'
import type { UnlabelledCountsResource } from '@/ts/threads/UnlabelledCountsResource'

export type MailboxCountsResource = {
    object: 'mailbox_counts'
    folders: Array<FolderCountResource>
    addresses: Array<AddressCountResource>
    labels: Array<LabelCountResource>
    categories: Array<InboxCategoryCountResource>
    unlabelled: UnlabelledCountsResource
    team: TeamCountsResource
}