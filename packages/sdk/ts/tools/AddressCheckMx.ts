import type { AddressMxStatus } from '@/ts/tools/AddressMxStatus'

export type AddressCheckMx = {
    status: AddressMxStatus
    hosts: Array<string>
}