import type { ListOptions } from '@/ts/core/ListOptions'
import type { PeopleSort } from '@/ts/contacts/PeopleSort'

export type PersonListOptions = ListOptions & {
    q?: string
    email?: string
    sort?: PeopleSort
    blocked?: boolean
}