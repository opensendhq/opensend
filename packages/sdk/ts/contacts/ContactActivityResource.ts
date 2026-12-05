import type { ContactActivityBucket } from '@/ts/contacts/ContactActivityBucket'
import type { ContactActivityTotals } from '@/ts/contacts/ContactActivityTotals'
import type { ContactReplyTime } from '@/ts/contacts/ContactReplyTime'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type ContactActivityResource = {
    object: 'contact_activity'
    email: string
    since: string
    until: string
    grain: TrackingGrain | (string & {})
    buckets: Array<ContactActivityBucket>
    totals: ContactActivityTotals
    replyTime: ContactReplyTime
}