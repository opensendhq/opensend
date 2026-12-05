import type {
    DeletedOutOfOfficeResource,
    OutOfOfficeListOptions,
    OutOfOfficeResource,
    OutOfOfficeSet,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const OutOfOfficeToWire = (body: OutOfOfficeSet) => ({
    ...body,
    startsAt: body.startsAt === null ? null : ToInstant(body.startsAt),
    endsAt: body.endsAt === null ? null : ToInstant(body.endsAt)
})

const OutOfOffice = (transport: Transport) => ({
    list: (options: OutOfOfficeListOptions = {}): Promise<Array<OutOfOfficeResource>> =>
        FetchList<OutOfOfficeResource>(transport, API_PATHS.OUT_OF_OFFICE, options, {
            [QUERY_KEYS.ADDRESS]: options.address
        }),

    set: (address: string, body: OutOfOfficeSet, options: RequestScope = {}): Promise<OutOfOfficeResource> =>
        transport.request<OutOfOfficeResource>(API_PATHS.OUT_OF_OFFICE, {
            method: HTTP_METHODS.PUT,
            query: { [QUERY_KEYS.ADDRESS]: address },
            body: OutOfOfficeToWire(body),
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    clear: (address: string, options: RequestScope = {}): Promise<DeletedOutOfOfficeResource> =>
        transport.request<DeletedOutOfOfficeResource>(API_PATHS.OUT_OF_OFFICE, {
            method: HTTP_METHODS.DELETE,
            query: { [QUERY_KEYS.ADDRESS]: address },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default OutOfOffice