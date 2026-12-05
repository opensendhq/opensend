import type { ShareKind } from '@/ts/sharelinks/ShareKind'

export type ShareLinkResource = {
    object: 'share_link'
    id: string
    kind: ShareKind
    itemId: string
    itemName: string
    token: string
    url: string
    copyable: boolean
    views: number
    copies: number
    lastViewedAt: string | null
    lastCopiedAt: string | null
    createdAt: string
    updatedAt: string
}