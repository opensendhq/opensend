import type { ContactResource } from '@/ts/contacts/ContactResource'

export type AudienceContactResource = ContactResource & {
    addedAt: string
    unsubscribedAt: string | null
}