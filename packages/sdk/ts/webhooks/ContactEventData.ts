import type { ContactSource } from '@/ts/contacts/ContactSource'

export type ContactEventData = {
    contactId: string
    email: string
    name: string | null
    source?: ContactSource
    createdAt?: string
    updatedAt?: string
    deletedAt?: string
}