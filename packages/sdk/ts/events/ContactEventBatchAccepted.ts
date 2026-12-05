import type { ContactEventResultResource } from '@/ts/events/ContactEventResultResource'

export type ContactEventBatchAccepted = ContactEventResultResource & {
    index: number
}