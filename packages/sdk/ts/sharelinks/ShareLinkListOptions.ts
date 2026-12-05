import type { ListOptions } from '@/ts/core/ListOptions'
import type { ShareKind } from '@/ts/sharelinks/ShareKind'

export type ShareLinkListOptions = ListOptions & {
    kind?: ShareKind
}