import type { ContactAddressBookMemberResource } from '@/ts/contacts/ContactAddressBookMemberResource'
import type { CollectionPerson } from '@/ts/calendar/CollectionPerson'
import type { CollectionRight } from '@/ts/calendar/CollectionRight'

export type ContactAddressBookResource = {
    object: 'address_book'
    id: string
    owner: CollectionPerson
    access: CollectionRight
    members: Array<ContactAddressBookMemberResource> | null
}