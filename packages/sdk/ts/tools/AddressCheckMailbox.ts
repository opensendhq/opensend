import type { AddressConfidence } from '@/ts/tools/AddressConfidence'

export type AddressCheckMailbox = {
    exists: AddressConfidence
    valid: AddressConfidence
    randomInput: AddressConfidence
}