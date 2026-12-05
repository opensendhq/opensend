import type { ContactEventResource } from '@/ts/events/ContactEventResource'

export type ContactEventResultResource = ContactEventResource & {
    replayed: boolean
    enrolled: Array<string>
    resumed: number
}