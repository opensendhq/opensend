import type { ContactBlockRule } from '@/ts/contacts/ContactBlockRule'

export type ContactBlockResource = {
    object: 'contact_block'
    email: string
    blocked: boolean
    blockedBy?: ContactBlockRule
    created?: boolean
    removed?: Array<ContactBlockRule>
}