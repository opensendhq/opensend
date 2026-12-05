import type { RequestScope } from '@/ts/core/RequestScope'

export type AddressCheckOptions = RequestScope & {
    deep?: boolean
}