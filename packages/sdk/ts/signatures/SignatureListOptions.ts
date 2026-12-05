import type { ListOptions } from '@/ts/core/ListOptions'

export type SignatureListOptions = ListOptions & {
    address?: string
    from?: string
}