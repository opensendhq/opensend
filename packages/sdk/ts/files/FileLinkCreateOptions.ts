import type { RequestScope } from '@/ts/core/RequestScope'

export type FileLinkCreateOptions = RequestScope & {
    domain?: string
    reuse?: boolean
}