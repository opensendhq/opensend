import type {
    ContactEventBatchResource,
    ContactEventNameResource,
    ContactEventResultResource,
    ContactEventSend,
    RequestScope,
    SendScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'

import { HTTP_METHODS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const EventToWire = (body: ContactEventSend) => ({
    ...body,
    occurredAt: ToInstant(body.occurredAt)
})

const Events = (transport: Transport) => ({
    send: (body: ContactEventSend, options: SendScope = {}): Promise<ContactEventResultResource> =>
        transport.request<ContactEventResultResource>(API_PATHS.EVENTS, {
            method: HTTP_METHODS.POST,
            body: EventToWire(body),
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendBatch: (events: Array<ContactEventSend>, options: SendScope = {}): Promise<ContactEventBatchResource> =>
        transport.request<ContactEventBatchResource>(API_PATHS.EVENTS_BATCH, {
            method: HTTP_METHODS.POST,
            body: { events: events.map(EventToWire) },
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listNames: (options: RequestScope = {}): Promise<Array<ContactEventNameResource>> =>
        FetchList<ContactEventNameResource>(transport, API_PATHS.EVENT_NAMES, options)
})

export default Events