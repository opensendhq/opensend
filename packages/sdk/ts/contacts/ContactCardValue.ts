import type { ContactCardLabel } from '@/ts/contacts/ContactCardLabel'

export type ContactCardValue = {
    value: string
    label: ContactCardLabel | (string & {})
    customLabel: string | null
}