import type { LogWindow } from '@/ts/common/LogWindow'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ConnectedAppRequestListOptions = ListOptions & LogWindow & {
    failedOnly?: boolean
    statuses?: Array<number>
}