import type { RequestScope } from '@/ts/core/RequestScope'

export type DomainDnsOptions = RequestScope & {
    refresh?: boolean
}