import type { RequestScope } from '@/ts/core/RequestScope'

export type ConnectorActionListOptions = RequestScope & {
    search?: string
    limit?: number
}