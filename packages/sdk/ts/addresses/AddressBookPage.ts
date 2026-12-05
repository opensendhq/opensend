import type { AddressBookResource } from '@/ts/addresses/AddressBookResource'

export type AddressBookPage = AddressBookResource & {
    hasMore: boolean
    nextCursor: string | null
}