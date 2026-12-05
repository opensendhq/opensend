import type { ContactEventBatchAccepted } from '@/ts/events/ContactEventBatchAccepted'
import type { ContactEventBatchFailure } from '@/ts/events/ContactEventBatchFailure'

export type ContactEventBatchResource = {
    object: 'contact_event_batch'
    accepted: Array<ContactEventBatchAccepted>
    failed: Array<ContactEventBatchFailure>
}