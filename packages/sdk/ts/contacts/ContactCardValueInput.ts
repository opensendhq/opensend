import type { ContactCardLabel } from '@/ts/contacts/ContactCardLabel'

export type ContactCardValueInput = {
    value: string
    label?: ContactCardLabel
    customLabel?: string | null
}