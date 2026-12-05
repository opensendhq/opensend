import type { RequestScope } from '@/ts/core/RequestScope'

export type ExportListOptions = RequestScope & {
    limit?: number
    offset?: number
}