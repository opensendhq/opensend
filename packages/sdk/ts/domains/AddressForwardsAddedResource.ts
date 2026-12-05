import type { AddressForwardResource } from '@/ts/domains/AddressForwardResource'
import type { AddressForwardSkip } from '@/ts/domains/AddressForwardSkip'

export type AddressForwardsAddedResource = {
    object: 'address_forwards'
    added: Array<AddressForwardResource>
    skipped: Array<AddressForwardSkip>
}