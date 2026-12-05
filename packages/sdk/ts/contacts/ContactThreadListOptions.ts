import type { ContactThreadSort } from '@/ts/contacts/ContactThreadSort'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ContactThreadListOptions = ListOptions & {
    q?: string
    sort?: ContactThreadSort
}