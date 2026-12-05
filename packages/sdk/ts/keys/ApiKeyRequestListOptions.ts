import type { ApiKeyActivityListOptions } from '@/ts/keys/ApiKeyActivityListOptions'

export type ApiKeyRequestListOptions = ApiKeyActivityListOptions & {
    failedOnly?: boolean
    statuses?: Array<number>
    path?: string
}