import type { ShareKind } from '@/ts/sharelinks/ShareKind'

export type SharedCopyResource = {
    object: 'shared_copy'
    kind: ShareKind
    id: string
    name: string
    templateIds: Array<string>
}