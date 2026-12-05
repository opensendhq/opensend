import type {
    DeletedFormResource,
    DesignedFormResource,
    DeletedFormSubmissionResource,
    FormAnalyticsOptions,
    FormAnalyticsResource,
    FormCreate,
    FormDesignInput,
    FormDetailResource,
    FormListOptions,
    FormPatch,
    FormRedesignInput,
    FormResource,
    FormStarterDetailResource,
    FormStarterResource,
    FormSubmissionBatchDeleteResource,
    FormSubmissionListOptions,
    FormSubmissionResource,
    FormSubscribeValues,
    FormSubscriptionResource,
    Page,
    RequestScope,
    ResentFormConfirmationResource
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { TurnTimeout } from '@/resources/chats/TurnTimeout'
import { ToInstant } from '@/resources/emails/ToWire'

const SubmissionQuery = (options: FormSubmissionListOptions) => ({
    [QUERY_KEYS.Q]: options.q,
    [QUERY_KEYS.STATUS]: options.status
})

const WindowQuery = (options: FormAnalyticsOptions) => ({
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until)
})

const Forms = (transport: Transport) => ({
    list: (options: FormListOptions = {}): Promise<Page<FormResource>> =>
        FetchPage<FormResource>(transport, API_PATHS.FORMS, CURSOR_STYLES.CURSOR, options),

    listAll: (options: FormListOptions = {}): Promise<Array<FormResource>> =>
        CollectAll<FormResource>(transport, API_PATHS.FORMS, CURSOR_STYLES.CURSOR, options),

    iterate: (options: FormListOptions = {}): AsyncGenerator<FormResource, void, undefined> =>
        IteratePages<FormResource>(transport, API_PATHS.FORMS, CURSOR_STYLES.CURSOR, options),

    create: (body: FormCreate, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(API_PATHS.FORMS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    design: (body: FormDesignInput, options: RequestScope = {}): Promise<DesignedFormResource> =>
        transport.request<DesignedFormResource>(API_PATHS.FORMS_DESIGN, {
            method: HTTP_METHODS.POST,
            body,
            timeoutMs: TurnTimeout(transport, {}),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    redesign: (id: string, body: FormRedesignInput, options: RequestScope = {}): Promise<DesignedFormResource> =>
        transport.request<DesignedFormResource>(RequestPath(API_PATHS.FORM_REDESIGN, { id }), {
            method: HTTP_METHODS.POST,
            body,
            timeoutMs: TurnTimeout(transport, {}),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listStarters: (options: RequestScope = {}): Promise<Array<FormStarterResource>> =>
        FetchList<FormStarterResource>(transport, API_PATHS.FORM_STARTERS, options),

    getStarter: (slug: string, options: RequestScope = {}): Promise<FormStarterDetailResource> =>
        transport.request<FormStarterDetailResource>(RequestPath(API_PATHS.FORM_STARTER, { slug }), { signal: options.signal, apiKey: options.apiKey }),

    get: (id: string, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(RequestPath(API_PATHS.FORM, { id }), { signal: options.signal, apiKey: options.apiKey }),

    update: (id: string, patch: FormPatch, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(RequestPath(API_PATHS.FORM, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedFormResource> =>
        transport.request<DeletedFormResource>(RequestPath(API_PATHS.FORM, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    publish: (id: string, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(RequestPath(API_PATHS.FORM_PUBLISH, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    pause: (id: string, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(RequestPath(API_PATHS.FORM_PAUSE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resume: (id: string, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(RequestPath(API_PATHS.FORM_RESUME, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    duplicate: (id: string, options: RequestScope = {}): Promise<FormDetailResource> =>
        transport.request<FormDetailResource>(RequestPath(API_PATHS.FORM_DUPLICATE, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    analytics: (id: string, options: FormAnalyticsOptions = {}): Promise<FormAnalyticsResource> =>
        transport.request<FormAnalyticsResource>(RequestPath(API_PATHS.FORM_ANALYTICS, { id }), {
            query: WindowQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSubmissions: (id: string, options: FormSubmissionListOptions = {}): Promise<Page<FormSubmissionResource>> =>
        FetchPage<FormSubmissionResource>(transport, RequestPath(API_PATHS.FORM_SUBMISSIONS, { id }), CURSOR_STYLES.CURSOR, options, SubmissionQuery(options)),

    listAllSubmissions: (id: string, options: FormSubmissionListOptions = {}): Promise<Array<FormSubmissionResource>> =>
        CollectAll<FormSubmissionResource>(transport, RequestPath(API_PATHS.FORM_SUBMISSIONS, { id }), CURSOR_STYLES.CURSOR, options, SubmissionQuery(options)),

    iterateSubmissions: (id: string, options: FormSubmissionListOptions = {}): AsyncGenerator<FormSubmissionResource, void, undefined> =>
        IteratePages<FormSubmissionResource>(transport, RequestPath(API_PATHS.FORM_SUBMISSIONS, { id }), CURSOR_STYLES.CURSOR, options, SubmissionQuery(options)),

    getSubmission: (id: string, submissionId: string, options: RequestScope = {}): Promise<FormSubmissionResource> =>
        transport.request<FormSubmissionResource>(RequestPath(API_PATHS.FORM_SUBMISSION, { id, submissionId }), { signal: options.signal, apiKey: options.apiKey }),

    deleteSubmission: (id: string, submissionId: string, options: RequestScope = {}): Promise<DeletedFormSubmissionResource> =>
        transport.request<DeletedFormSubmissionResource>(RequestPath(API_PATHS.FORM_SUBMISSION, { id, submissionId }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deleteSubmissions: (id: string, submissionIds: Array<string>, options: RequestScope = {}): Promise<FormSubmissionBatchDeleteResource> =>
        transport.request<FormSubmissionBatchDeleteResource>(RequestPath(API_PATHS.FORM_SUBMISSIONS_BATCH_REMOVE, { id }), {
            method: HTTP_METHODS.POST,
            body: { ids: submissionIds },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    approveSubmission: (id: string, submissionId: string, options: RequestScope = {}): Promise<FormSubmissionResource> =>
        transport.request<FormSubmissionResource>(RequestPath(API_PATHS.FORM_SUBMISSION_APPROVE, { id, submissionId }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resendConfirmation: (id: string, submissionId: string, options: RequestScope = {}): Promise<ResentFormConfirmationResource> =>
        transport.request<ResentFormConfirmationResource>(RequestPath(API_PATHS.FORM_SUBMISSION_RESEND, { id, submissionId }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    subscribe: (formId: string, values: FormSubscribeValues, options: RequestScope = {}): Promise<FormSubscriptionResource> =>
        transport.request<FormSubscriptionResource>(RequestPath(API_PATHS.SUBSCRIBE_FORM, { formId }), {
            method: HTTP_METHODS.POST,
            body: values,
            anonymous: true,
            signal: options.signal
        })
})

export default Forms