import type { EncryptionKeyLookupOptions, EncryptionKeyLookupResource, EncryptionKeyPublish, EncryptionKeyResource, RequestScope } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'

import { HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

const Encryption = (transport: Transport) => ({
    listKeys: (options: RequestScope = {}): Promise<Array<EncryptionKeyResource>> =>
        FetchList<EncryptionKeyResource>(transport, API_PATHS.ENCRYPTION_KEYS, options),

    publishKey: (body: EncryptionKeyPublish, options: RequestScope = {}): Promise<EncryptionKeyResource> =>
        transport.request<EncryptionKeyResource>(API_PATHS.ENCRYPTION_KEYS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    lookupKeys: (options: EncryptionKeyLookupOptions): Promise<Array<EncryptionKeyLookupResource>> =>
        FetchList<EncryptionKeyLookupResource>(transport, API_PATHS.ENCRYPTION_KEYS_LOOKUP, options, {
            [QUERY_KEYS.ADDRESSES]: options.addresses.join(LIST_SEPARATOR)
        })
})

export default Encryption