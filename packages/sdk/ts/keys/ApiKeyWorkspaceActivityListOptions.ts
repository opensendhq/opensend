import type { ApiKeyActivityListOptions } from '@/ts/keys/ApiKeyActivityListOptions'

export type ApiKeyWorkspaceActivityListOptions = ApiKeyActivityListOptions & {
    keyIds?: Array<string>
}