import type { RequestScope } from '@/ts/core/RequestScope'

export type ThreadTrackingOptions = RequestScope & {
    address?: string
}