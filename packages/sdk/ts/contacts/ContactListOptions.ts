import type { ContactSource } from '@/ts/contacts/ContactSource'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ContactListOptions = ListOptions & {
    source?: ContactSource
    q?: string
    audienceId?: string
}