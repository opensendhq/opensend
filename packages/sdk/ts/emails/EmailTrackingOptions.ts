import type { RequestScope } from '@/ts/core/RequestScope'

export type EmailTrackingOptions = RequestScope & {
    address?: string
}