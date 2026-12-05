import type { OwnershipPerson } from '@/ts/workspaces/OwnershipPerson'

export type IncomingOwnershipOfferResource = {
    object: 'ownership_offer'
    workspaceId: string
    workspaceName: string
    from: OwnershipPerson
    offeredAt: string
    expiresAt: string
}