import type { ContactResource } from '@/ts/contacts/ContactResource'

export type AudienceMemberResource = {
    object: 'audience_member'
    audienceId: string
    addedAt: string
    contact: ContactResource
}