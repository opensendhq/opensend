import type { CursorStyle, ListOptions, Page, PageEnvelope, QueryValues, RequestScope } from '@/ts'

import type { Transport } from '@/core/Transport'

import { QUERY_KEYS } from '@/data/runtime'

export const FetchPage = async <T>(
    transport: Transport,
    path: string,
    style: CursorStyle,
    options: ListOptions = {},
    query: QueryValues = {}
): Promise<Page<T>> => {
    const payload = await transport.request<PageEnvelope | undefined>(path, {
        query: { ...query, [QUERY_KEYS.LIMIT]: options.limit, [style.PARAM]: options.cursor },
        signal: options.signal,
        apiKey: options.apiKey
    })

    const next = payload?.[style.FIELD]
    const nextCursor = typeof next === 'string' && next.length > 0 ? next : null

    return {
        items: (payload?.data ?? []) as Array<T>,
        hasMore: typeof payload?.hasMore === 'boolean' ? payload.hasMore : nextCursor !== null,
        nextCursor
    }
}

export const IteratePages = async function* <T>(
    transport: Transport,
    path: string,
    style: CursorStyle,
    options: ListOptions = {},
    query: QueryValues = {}
): AsyncGenerator<T, void, undefined> {
    let cursor = options.cursor

    for (;;) {
        const page = await FetchPage<T>(transport, path, style, { ...options, cursor }, query)

        for (const item of page.items) yield item

        if (!page.hasMore || !page.nextCursor || page.nextCursor === cursor) return

        cursor = page.nextCursor
    }
}

export const CollectAll = async <T>(
    transport: Transport,
    path: string,
    style: CursorStyle,
    options: ListOptions = {},
    query: QueryValues = {}
): Promise<Array<T>> => {
    const all: Array<T> = []

    for await (const item of IteratePages<T>(transport, path, style, options, query)) all.push(item)

    return all
}

export const FetchList = async <T>(
    transport: Transport,
    path: string,
    options: RequestScope = {},
    query?: QueryValues
): Promise<Array<T>> => {
    const payload = await transport.request<PageEnvelope | undefined>(path, {
        query,
        signal: options.signal,
        apiKey: options.apiKey
    })

    return (payload?.data ?? []) as Array<T>
}