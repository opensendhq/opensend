import type { AddressMemberResource } from '@/ts/domains/AddressMemberResource'

export type AddressMemberListResource = {
    object: 'list'
    data: Array<AddressMemberResource>
}