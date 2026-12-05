import type {
    DataEnvelope,
    DeletedRuleResource,
    Page,
    RequestScope,
    RuleCreate,
    RuleListOptions,
    RulePatch,
    RuleResource,
    RuleRunListOptions,
    RuleRunResource,
    RuleStatsOptions,
    RuleStatsResource,
    RuleTestInput,
    RuleTestResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'
import SearchQuery from '@/core/SearchQuery'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { WindowQuery } from '@/resources/keys/LogQuery'

const ListQuery = (options: RuleListOptions) => ({
    [QUERY_KEYS.ENABLED]: options.enabled === undefined ? undefined : String(options.enabled),
    ...SearchQuery(options)
})

const RunsQuery = (options: RuleRunListOptions) => ({
    [QUERY_KEYS.RULE_ID]: options.ruleId,
    [QUERY_KEYS.RULE_IDS]: options.ruleIds?.join(LIST_SEPARATOR),
    [QUERY_KEYS.THREAD_ID]: options.threadId
})

const Rules = (transport: Transport) => ({
    list: (options: RuleListOptions = {}): Promise<Page<RuleResource>> =>
        FetchPage<RuleResource>(transport, API_PATHS.RULES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: RuleListOptions = {}): Promise<Array<RuleResource>> =>
        CollectAll<RuleResource>(transport, API_PATHS.RULES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: RuleListOptions = {}): AsyncGenerator<RuleResource, void, undefined> =>
        IteratePages<RuleResource>(transport, API_PATHS.RULES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<RuleResource> =>
        transport.request<RuleResource>(RequestPath(API_PATHS.RULE, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: RuleCreate, options: RequestScope = {}): Promise<RuleResource> =>
        transport.request<RuleResource>(API_PATHS.RULES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: RulePatch, options: RequestScope = {}): Promise<RuleResource> =>
        transport.request<RuleResource>(RequestPath(API_PATHS.RULE, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedRuleResource> =>
        transport.request<DeletedRuleResource>(RequestPath(API_PATHS.RULE, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    reorder: async (ruleIds: Array<string>, options: RequestScope = {}): Promise<Array<RuleResource>> => {
        const envelope = await transport.request<DataEnvelope<RuleResource>>(API_PATHS.RULES_REORDER, {
            method: HTTP_METHODS.POST,
            body: { ruleIds },
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })

        return envelope?.data ?? []
    },

    test: (id: string, body: RuleTestInput = {}, options: RequestScope = {}): Promise<RuleTestResource> =>
        transport.request<RuleTestResource>(RequestPath(API_PATHS.RULE_TEST, { id }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listRuns: (options: RuleRunListOptions = {}): Promise<Page<RuleRunResource>> =>
        FetchPage<RuleRunResource>(transport, API_PATHS.RULE_RUNS, CURSOR_STYLES.CURSOR, options, RunsQuery(options)),

    listAllRuns: (options: RuleRunListOptions = {}): Promise<Array<RuleRunResource>> =>
        CollectAll<RuleRunResource>(transport, API_PATHS.RULE_RUNS, CURSOR_STYLES.CURSOR, options, RunsQuery(options)),

    iterateRuns: (options: RuleRunListOptions = {}): AsyncGenerator<RuleRunResource, void, undefined> =>
        IteratePages<RuleRunResource>(transport, API_PATHS.RULE_RUNS, CURSOR_STYLES.CURSOR, options, RunsQuery(options)),

    stats: (options: RuleStatsOptions = {}): Promise<RuleStatsResource> =>
        transport.request<RuleStatsResource>(API_PATHS.RULES_STATS, {
            query: {
                ...WindowQuery(options),
                [QUERY_KEYS.RULE_IDS]: options.ruleIds?.join(LIST_SEPARATOR),
                [QUERY_KEYS.GRAIN]: options.grain,
                [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes
            },
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Rules