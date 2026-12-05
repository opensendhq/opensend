import type { ContactCardAddressInput } from '@/ts/contacts/ContactCardAddressInput'
import type { ContactCardKind } from '@/ts/contacts/ContactCardKind'
import type { ContactCardNameInput } from '@/ts/contacts/ContactCardNameInput'
import type { ContactCardValueInput } from '@/ts/contacts/ContactCardValueInput'

export type ContactCardCreate = {
    email?: string | null
    name?: string | null
    nameParts?: ContactCardNameInput | null
    nickname?: string | null
    organization?: string | null
    department?: string | null
    title?: string | null
    birthday?: string | null
    notes?: string | null
    emails?: Array<ContactCardValueInput>
    phones?: Array<ContactCardValueInput>
    addresses?: Array<ContactCardAddressInput>
    urls?: Array<ContactCardValueInput>
    kind?: ContactCardKind
    members?: Array<string>
    addressBook?: string
}