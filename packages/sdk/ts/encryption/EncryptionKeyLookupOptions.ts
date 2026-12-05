import type { RequestScope } from '@/ts/core/RequestScope'

export type EncryptionKeyLookupOptions = RequestScope & {
    addresses: Array<string>
}