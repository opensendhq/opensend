import type { RequestScope } from '@/ts/core/RequestScope'

export type ApiKeyWorkspaceScope = RequestScope & {
    workspaceId?: string
}