import type { RequestScope } from '@/ts/core/RequestScope'

export type ImportFailuresOptions = RequestScope & {
    after?: number
    limit?: number
}