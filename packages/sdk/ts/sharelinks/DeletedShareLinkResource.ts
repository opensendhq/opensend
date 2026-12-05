import type { ShareLinkResource } from '@/ts/sharelinks/ShareLinkResource'

export type DeletedShareLinkResource = ShareLinkResource & {
    deleted: true
}