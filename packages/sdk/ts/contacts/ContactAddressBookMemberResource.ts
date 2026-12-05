import type { CollectionAccess } from '@/ts/calendar/CollectionAccess'

export type ContactAddressBookMemberResource = {
    object: 'address_book_member'
    addressBookId: string
    memberId: string
    name: string | null
    email: string
    access: CollectionAccess
    createdAt: string
    updatedAt: string
}