import type { RequestScope } from '@/ts/core/RequestScope'

export type DnsConnectionStartOptions = RequestScope & {
    returnUrl?: string
}