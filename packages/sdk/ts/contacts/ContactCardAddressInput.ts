import type { ContactCardLabel } from '@/ts/contacts/ContactCardLabel'

export type ContactCardAddressInput = {
    label?: ContactCardLabel
    customLabel?: string | null
    street?: string | null
    locality?: string | null
    region?: string | null
    postalCode?: string | null
    country?: string | null
}