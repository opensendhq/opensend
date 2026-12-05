import type { ContactCardDuplicateReason } from '@/ts/contacts/ContactCardDuplicateReason'
import type { ContactCardResource } from '@/ts/contacts/ContactCardResource'

export type ContactCardDuplicateGroupResource = {
    object: 'contact_card_duplicates'
    reason: ContactCardDuplicateReason
    cards: Array<ContactCardResource>
}