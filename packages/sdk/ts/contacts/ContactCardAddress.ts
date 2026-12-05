import type { ContactCardLabel } from '@/ts/contacts/ContactCardLabel'

export type ContactCardAddress = {
    label: ContactCardLabel | (string & {})
    customLabel: string | null
    street: string | null
    locality: string | null
    region: string | null
    postalCode: string | null
    country: string | null
}