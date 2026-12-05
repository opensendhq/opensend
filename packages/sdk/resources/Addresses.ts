import type { AddressBookPage, AddressBookResource, AddressEnvelope, AddressResource, ListOptions } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { IteratePages } from '@/core'

import { CURSOR_STYLES, QUERY_KEYS } from '@/data/runtime'

const Addresses = (transport: Transport) => {
    const page = async (options: ListOptions = {}): Promise<AddressBookPage> => {
        const envelope = await transport.request<AddressEnvelope>(API_PATHS.ADDRESSES, {
            query: { [QUERY_KEYS.LIMIT]: options.limit, [CURSOR_STYLES.CURSOR.PARAM]: options.cursor },
            signal: options.signal,
            apiKey: options.apiKey
        })

        const nextCursor = typeof envelope.nextCursor === 'string' && envelope.nextCursor.length > 0 ? envelope.nextCursor : null

        return {
            unrestricted: envelope.unrestricted,
            addresses: envelope.data ?? [],
            domains: envelope.domains ?? [],
            hasMore: typeof envelope.hasMore === 'boolean' ? envelope.hasMore : nextCursor !== null,
            nextCursor
        }
    }

    return {
        list: page,

        listAll: async (options: ListOptions = {}): Promise<AddressBookResource> => {
            let cursor = options.cursor
            let current = await page(options)
            const addresses = [...current.addresses]

            while (current.hasMore && current.nextCursor && current.nextCursor !== cursor) {
                cursor = current.nextCursor
                current = await page({ ...options, cursor })
                addresses.push(...current.addresses)
            }

            return { unrestricted: current.unrestricted, addresses, domains: current.domains }
        },

        iterate: (options: ListOptions = {}): AsyncGenerator<AddressResource, void, undefined> =>
            IteratePages<AddressResource>(transport, API_PATHS.ADDRESSES, CURSOR_STYLES.CURSOR, options)
    }
}

export default Addresses