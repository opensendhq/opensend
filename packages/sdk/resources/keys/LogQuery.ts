import type { ApiKeyRequestListOptions, LogWindow } from '@/ts'

import { LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

export const WindowQuery = (options: LogWindow) => ({
    [QUERY_KEYS.SINCE]: options.since === undefined ? undefined : ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: options.until === undefined ? undefined : ToInstant(options.until)
})

export const RequestQuery = (options: ApiKeyRequestListOptions) => ({
    ...WindowQuery(options),
    [QUERY_KEYS.FAILED_ONLY]: options.failedOnly === undefined ? undefined : String(options.failedOnly),
    [QUERY_KEYS.STATUS]: options.statuses?.length ? options.statuses.join(LIST_SEPARATOR) : undefined,
    [QUERY_KEYS.PATH]: options.path
})