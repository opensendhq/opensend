import type { RequestScope } from '@/ts/core/RequestScope'

export type DirectoryPeopleListOptions = RequestScope & {
    startIndex?: number
    count?: number
}