import type { RequestScope } from '@/ts/core/RequestScope'

export type DkimCheckOptions = RequestScope & {
    selector?: string
}