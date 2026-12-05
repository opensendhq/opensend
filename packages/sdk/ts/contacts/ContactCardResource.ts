import type { ContactCardAddress } from '@/ts/contacts/ContactCardAddress'
import type { ContactCardKind } from '@/ts/contacts/ContactCardKind'
import type { ContactCardName } from '@/ts/contacts/ContactCardName'
import type { ContactCardValue } from '@/ts/contacts/ContactCardValue'

export type ContactCardResource = {
    object: 'contact_card'
    id: string
    uid: string
    kind: ContactCardKind
    members: Array<string>
    email: string | null
    name: string | null
    nameParts: ContactCardName | null
    nickname: string | null
    organization: string | null
    department: string | null
    title: string | null
    birthday: string | null
    notes: string | null
    emails: Array<ContactCardValue>
    phones: Array<ContactCardValue>
    addresses: Array<ContactCardAddress>
    urls: Array<ContactCardValue>
    photoUrl: string | null
    createdAt: string
    updatedAt: string
}