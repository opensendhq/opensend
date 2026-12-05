import type { ContactBlockRule } from '@/ts/contacts/ContactBlockRule'
import type { ContactSource } from '@/ts/contacts/ContactSource'

export type PersonResource = {
    object: 'person'
    email: string
    displayEmail: string
    name: string | null
    saved: boolean
    source: ContactSource | (string & {}) | null
    notes: string | null
    attributes: Record<string, string>
    photoUrl: string | null
    threads: number | null
    lastAt: string | null
    createdAt: string | null
    updatedAt: string | null
    blockedBy: ContactBlockRule | null
}