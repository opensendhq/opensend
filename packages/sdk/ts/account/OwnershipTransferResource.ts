import type { OwnershipPerson } from '@/ts/workspaces/OwnershipPerson'

export type OwnershipTransferResource = {
    object: 'ownership_transfer'
    workspaceId: string
    workspaceName: string
    accepted: true
    previousOwner: OwnershipPerson
    previousOwnerRoleName: string
}