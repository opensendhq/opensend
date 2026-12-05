import type { RequestScope } from '@/ts/core/RequestScope'

export type ThreadCountsOptions = RequestScope & {
    address?: string
    hideLabelled?: boolean
}