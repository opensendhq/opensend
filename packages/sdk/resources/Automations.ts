import type {
    AutomationAnalyticsOptions,
    AutomationAnalyticsResource,
    AutomationCreate,
    AutomationDetailResource,
    AutomationEnroll,
    AutomationEnrollmentDetailResource,
    AutomationEnrollmentListOptions,
    AutomationEnrollmentResource,
    AutomationListOptions,
    AutomationPatch,
    AutomationResource,
    AutomationRunListOptions,
    AutomationRunResource,
    AutomationStarterResource,
    AutomationStatsOptions,
    AutomationStatsResource,
    AutomationTestResource,
    AutomationTestSend,
    AutomationVersionResource,
    DeletedAutomationResource,
    Page,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, LIST_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const ListQuery = (options: AutomationListOptions) => ({
    [QUERY_KEYS.STATUS]: options.status
})

const EnrollmentQuery = (options: AutomationEnrollmentListOptions) => ({
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.STEP_KEY]: options.stepKey,
    [QUERY_KEYS.Q]: options.q
})

const WindowQuery = (options: AutomationStatsOptions) => ({
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until)
})

const AnalyticsQuery = (options: AutomationAnalyticsOptions) => ({
    [QUERY_KEYS.AUTOMATION_IDS]: options.automationIds?.length ? options.automationIds.join(LIST_SEPARATOR) : undefined,
    ...WindowQuery(options)
})

const RunQuery = (options: AutomationRunListOptions) => ({
    [QUERY_KEYS.EVENT]: options.event,
    [QUERY_KEYS.STEP_KEY]: options.stepKey,
    [QUERY_KEYS.OUTCOME]: options.outcome
})

const Automations = (transport: Transport) => ({
    list: (options: AutomationListOptions = {}): Promise<Page<AutomationResource>> =>
        FetchPage<AutomationResource>(transport, API_PATHS.AUTOMATIONS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: AutomationListOptions = {}): Promise<Array<AutomationResource>> =>
        CollectAll<AutomationResource>(transport, API_PATHS.AUTOMATIONS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: AutomationListOptions = {}): AsyncGenerator<AutomationResource, void, undefined> =>
        IteratePages<AutomationResource>(transport, API_PATHS.AUTOMATIONS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    create: (body: AutomationCreate, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(API_PATHS.AUTOMATIONS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listStarters: (options: RequestScope = {}): Promise<Array<AutomationStarterResource>> =>
        FetchList<AutomationStarterResource>(transport, API_PATHS.AUTOMATION_STARTERS, options),

    get: (id: string, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION, { id }), { signal: options.signal, apiKey: options.apiKey }),

    update: (id: string, patch: AutomationPatch, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedAutomationResource> =>
        transport.request<DeletedAutomationResource>(RequestPath(API_PATHS.AUTOMATION, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    publish: (id: string, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION_PUBLISH, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    pause: (id: string, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION_PAUSE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resume: (id: string, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION_RESUME, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    archive: (id: string, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION_ARCHIVE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    duplicate: (id: string, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION_DUPLICATE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    sendTest: (id: string, body: AutomationTestSend, options: RequestScope = {}): Promise<AutomationTestResource> =>
        transport.request<AutomationTestResource>(RequestPath(API_PATHS.AUTOMATION_TEST, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listVersions: (id: string, options: RequestScope = {}): Promise<Array<AutomationVersionResource>> =>
        FetchList<AutomationVersionResource>(transport, RequestPath(API_PATHS.AUTOMATION_VERSIONS, { id }), options),

    restoreVersion: (id: string, version: number, options: RequestScope = {}): Promise<AutomationDetailResource> =>
        transport.request<AutomationDetailResource>(RequestPath(API_PATHS.AUTOMATION_VERSION_RESTORE, { id, version }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    stats: (id: string, options: AutomationStatsOptions = {}): Promise<AutomationStatsResource> =>
        transport.request<AutomationStatsResource>(RequestPath(API_PATHS.AUTOMATION_STATS, { id }), {
            query: WindowQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    analytics: (options: AutomationAnalyticsOptions = {}): Promise<AutomationAnalyticsResource> =>
        transport.request<AutomationAnalyticsResource>(API_PATHS.AUTOMATIONS_ANALYTICS, {
            query: AnalyticsQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listRuns: (id: string, options: AutomationRunListOptions = {}): Promise<Page<AutomationRunResource>> =>
        FetchPage<AutomationRunResource>(transport, RequestPath(API_PATHS.AUTOMATION_RUNS, { id }), CURSOR_STYLES.CURSOR, options, RunQuery(options)),

    listAllRuns: (id: string, options: AutomationRunListOptions = {}): Promise<Array<AutomationRunResource>> =>
        CollectAll<AutomationRunResource>(transport, RequestPath(API_PATHS.AUTOMATION_RUNS, { id }), CURSOR_STYLES.CURSOR, options, RunQuery(options)),

    iterateRuns: (id: string, options: AutomationRunListOptions = {}): AsyncGenerator<AutomationRunResource, void, undefined> =>
        IteratePages<AutomationRunResource>(transport, RequestPath(API_PATHS.AUTOMATION_RUNS, { id }), CURSOR_STYLES.CURSOR, options, RunQuery(options)),

    listEnrollments: (id: string, options: AutomationEnrollmentListOptions = {}): Promise<Page<AutomationEnrollmentResource>> =>
        FetchPage<AutomationEnrollmentResource>(transport, RequestPath(API_PATHS.AUTOMATION_ENROLLMENTS, { id }), CURSOR_STYLES.CURSOR, options, EnrollmentQuery(options)),

    listAllEnrollments: (id: string, options: AutomationEnrollmentListOptions = {}): Promise<Array<AutomationEnrollmentResource>> =>
        CollectAll<AutomationEnrollmentResource>(transport, RequestPath(API_PATHS.AUTOMATION_ENROLLMENTS, { id }), CURSOR_STYLES.CURSOR, options, EnrollmentQuery(options)),

    iterateEnrollments: (id: string, options: AutomationEnrollmentListOptions = {}): AsyncGenerator<AutomationEnrollmentResource, void, undefined> =>
        IteratePages<AutomationEnrollmentResource>(transport, RequestPath(API_PATHS.AUTOMATION_ENROLLMENTS, { id }), CURSOR_STYLES.CURSOR, options, EnrollmentQuery(options)),

    getEnrollment: (id: string, enrollmentId: string, options: RequestScope = {}): Promise<AutomationEnrollmentDetailResource> =>
        transport.request<AutomationEnrollmentDetailResource>(RequestPath(API_PATHS.AUTOMATION_ENROLLMENT, { id, enrollmentId }), { signal: options.signal, apiKey: options.apiKey }),

    enroll: (id: string, body: AutomationEnroll, options: RequestScope = {}): Promise<AutomationEnrollmentResource> =>
        transport.request<AutomationEnrollmentResource>(RequestPath(API_PATHS.AUTOMATION_ENROLLMENTS, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    exitEnrollment: (id: string, enrollmentId: string, options: RequestScope = {}): Promise<AutomationEnrollmentResource> =>
        transport.request<AutomationEnrollmentResource>(RequestPath(API_PATHS.AUTOMATION_ENROLLMENT_EXIT, { id, enrollmentId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Automations