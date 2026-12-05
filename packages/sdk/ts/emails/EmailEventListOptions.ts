import type { ListOptions } from '@/ts/core/ListOptions'

export type EmailEventListOptions = ListOptions & {
    address?: string
    messageId?: string
}