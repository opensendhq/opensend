import type { RequestScope } from '@/ts/core/RequestScope'

export type ThreadDeliveryOptions = RequestScope & {
    address?: string
}