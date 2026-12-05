import type { Page } from '@/ts/core/Page'
import type { PersonResource } from '@/ts/contacts/PersonResource'

export type PeoplePage = Page<PersonResource> & {
    seen: boolean
}