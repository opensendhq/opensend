import type { AddressForwardStatus } from '@/ts/domains/AddressForwardStatus'

export type AddressForwardResource = {
    object: 'address_forward'
    id: string
    addressId: string
    email: string
    enabled: boolean
    status: AddressForwardStatus
    confirmedAt: string | null
    askedAt: string | null
    lastRelayAt: string | null
    lastError: string | null
    failures: number
    createdAt: string
}