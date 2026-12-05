import type { AddressRole } from '@/ts/addresses/AddressRole'

export type AddressResource = {
    object: 'address'
    address: string
    enabled: boolean
    canSend: boolean
    role: AddressRole
}