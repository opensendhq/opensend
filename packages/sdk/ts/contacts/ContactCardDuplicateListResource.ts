import type { ContactCardDuplicateGroupResource } from '@/ts/contacts/ContactCardDuplicateGroupResource'

export type ContactCardDuplicateListResource = {
    object: 'list'
    data: Array<ContactCardDuplicateGroupResource>
    hasMore: boolean
}