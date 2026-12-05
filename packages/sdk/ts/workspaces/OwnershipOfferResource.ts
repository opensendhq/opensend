import type { OwnershipPerson } from '@/ts/workspaces/OwnershipPerson'

export type OwnershipOfferResource = {
    object: 'ownership_offer'
    workspaceId: string
    to: OwnershipPerson
    offeredAt: string
    expiresAt: string
}