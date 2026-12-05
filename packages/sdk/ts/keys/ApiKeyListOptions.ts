import type { ListOptions } from '@/ts/core/ListOptions'

export type ApiKeyListOptions = ListOptions & {
    q?: string
    workspaceId?: string
}