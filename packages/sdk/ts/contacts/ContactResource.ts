import type { ContactSource } from '@/ts/contacts/ContactSource'

export type ContactResource = {
    object: 'contact'
    email: string
    name: string | null
    source: ContactSource | (string & {})
    notes: string | null
    attributes: Record<string, string>
    photoUrl: string | null
    lastSeenAt: string | null
    createdAt: string
    updatedAt: string
}