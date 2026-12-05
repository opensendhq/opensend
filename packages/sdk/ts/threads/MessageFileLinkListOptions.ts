import type { ListOptions } from '@/ts/core/ListOptions'

export type MessageFileLinkListOptions = ListOptions & {
    includeRevoked?: boolean
}