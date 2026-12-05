import type { OwnershipPerson } from '@/ts/workspaces/OwnershipPerson'

export type DeclinedOwnershipOfferResource = {
    object: 'ownership_offer'
    workspaceId: string
    workspaceName: string
    declined: true
    owner: OwnershipPerson
}