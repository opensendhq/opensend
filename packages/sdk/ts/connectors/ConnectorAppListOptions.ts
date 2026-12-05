import type { ListOptions } from '@/ts/core/ListOptions'

export type ConnectorAppListOptions = ListOptions & {
    search?: string
    category?: string
}