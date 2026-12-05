import type { ContactCardKind } from '@/ts/contacts/ContactCardKind'
import type { ListOptions } from '@/ts/core/ListOptions'

export type ContactCardListOptions = ListOptions & {
    email?: string
    withoutEmail?: boolean
    kind?: ContactCardKind
    groupId?: string
    addressBook?: string
}