import type { ApiKeyRequestListOptions } from '@/ts/keys/ApiKeyRequestListOptions'

export type ApiKeyWorkspaceRequestListOptions = ApiKeyRequestListOptions & {
    keyIds?: Array<string>
}