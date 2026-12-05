import type {
    DeletedTemplateResource,
    DesignedTemplateResource,
    DeletedTemplateVersionResource,
    ListOptions,
    Page,
    RequestScope,
    SendScope,
    SentTemplateEmailResource,
    TemplateAnalyticsOptions,
    TemplateAnalyticsResource,
    TemplateContentSource,
    TemplateCreate,
    TemplateDesignInput,
    TemplateDetailResource,
    TemplateDuplicate,
    TemplateFontResource,
    TemplateImageOptions,
    TemplateImageResource,
    TemplateListOptions,
    TemplatePatch,
    TemplatePreviewInput,
    TemplatePublishOptions,
    TemplatePreviewResource,
    TemplateRedesignInput,
    TemplateRenderInput,
    TemplateRenderResource,
    TemplateResource,
    TemplateRestoreInput,
    TemplateRestoredResource,
    TemplateSend,
    TemplateSendEnvelope,
    TemplateSendListOptions,
    TemplateSendsResource,
    TemplateStarterDetailResource,
    TemplateStarterListOptions,
    TemplateStarterOptions,
    TemplateStarterResource,
    TemplateVersionResource,
    UploadedTemplateImageResource,
    RawBody
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CropQuery } from '@/resources/images/CropQuery'
import { ImageTimeout } from '@/resources/images/ImageTimeout'

import { CollectAll, FetchList, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { TurnTimeout } from '@/resources/chats/TurnTimeout'
import { TemplateSendToWire, ToInstant } from '@/resources/emails/ToWire'

const ListQuery = (options: TemplateListOptions) => ({
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.SEARCH]: options.search,
    [QUERY_KEYS.SORT]: options.sort
})

const Flag = (value: boolean | undefined): string | undefined => value === undefined ? undefined : String(value)

const WindowQuery = (options: TemplateAnalyticsOptions) => ({
    [QUERY_KEYS.DAYS]: options.days,
    [QUERY_KEYS.MINUTES]: options.minutes,
    [QUERY_KEYS.SINCE]: ToInstant(options.since),
    [QUERY_KEYS.UNTIL]: ToInstant(options.until),
    [QUERY_KEYS.GRAIN]: options.grain,
    [QUERY_KEYS.OFFSET_MINUTES]: options.offsetMinutes
})

const Templates = (transport: Transport) => ({
    list: (options: TemplateListOptions = {}): Promise<Page<TemplateResource>> =>
        FetchPage<TemplateResource>(transport, API_PATHS.TEMPLATES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: TemplateListOptions = {}): Promise<Array<TemplateResource>> =>
        CollectAll<TemplateResource>(transport, API_PATHS.TEMPLATES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: TemplateListOptions = {}): AsyncGenerator<TemplateResource, void, undefined> =>
        IteratePages<TemplateResource>(transport, API_PATHS.TEMPLATES, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listStarters: (options: TemplateStarterListOptions = {}): Promise<Array<TemplateStarterResource>> =>
        FetchList<TemplateStarterResource>(transport, API_PATHS.TEMPLATE_STARTERS, options, { [QUERY_KEYS.CATEGORY]: options.category }),

    listFonts: (options: RequestScope = {}): Promise<Array<TemplateFontResource>> =>
        FetchList<TemplateFontResource>(transport, API_PATHS.TEMPLATE_FONTS, options),

    getStarter: (slug: string, options: TemplateStarterOptions = {}): Promise<TemplateStarterDetailResource> =>
        transport.request<TemplateStarterDetailResource>(RequestPath(API_PATHS.TEMPLATE_STARTER, { slug }), {
            query: { [QUERY_KEYS.STYLE]: options.style },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    render: (body: TemplateRenderInput, options: RequestScope = {}): Promise<TemplateRenderResource> =>
        transport.request<TemplateRenderResource>(API_PATHS.TEMPLATE_RENDER, {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    get: (idOrSlug: string, options: RequestScope = {}): Promise<TemplateDetailResource> =>
        transport.request<TemplateDetailResource>(RequestPath(API_PATHS.TEMPLATE, { id: idOrSlug }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: TemplateCreate, options: RequestScope = {}): Promise<TemplateResource> =>
        transport.request<TemplateResource>(API_PATHS.TEMPLATES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (idOrSlug: string, patch: TemplatePatch, options: RequestScope = {}): Promise<TemplateDetailResource> =>
        transport.request<TemplateDetailResource>(RequestPath(API_PATHS.TEMPLATE, { id: idOrSlug }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (idOrSlug: string, options: RequestScope = {}): Promise<DeletedTemplateResource> =>
        transport.request<DeletedTemplateResource>(RequestPath(API_PATHS.TEMPLATE, { id: idOrSlug }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    duplicate: (idOrSlug: string, body: TemplateDuplicate = {}, options: RequestScope = {}): Promise<TemplateDetailResource> =>
        transport.request<TemplateDetailResource>(RequestPath(API_PATHS.TEMPLATE_DUPLICATE, { id: idOrSlug }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    replaceContent: (idOrSlug: string, body: TemplateContentSource, options: RequestScope = {}): Promise<TemplateDetailResource> =>
        transport.request<TemplateDetailResource>(RequestPath(API_PATHS.TEMPLATE_CONTENT, { id: idOrSlug }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listVersions: (idOrSlug: string, options: ListOptions = {}): Promise<Page<TemplateVersionResource>> =>
        FetchPage<TemplateVersionResource>(transport, RequestPath(API_PATHS.TEMPLATE_VERSIONS, { id: idOrSlug }), CURSOR_STYLES.CURSOR, options),

    listAllVersions: (idOrSlug: string, options: ListOptions = {}): Promise<Array<TemplateVersionResource>> =>
        CollectAll<TemplateVersionResource>(transport, RequestPath(API_PATHS.TEMPLATE_VERSIONS, { id: idOrSlug }), CURSOR_STYLES.CURSOR, options),

    iterateVersions: (idOrSlug: string, options: ListOptions = {}): AsyncGenerator<TemplateVersionResource, void, undefined> =>
        IteratePages<TemplateVersionResource>(transport, RequestPath(API_PATHS.TEMPLATE_VERSIONS, { id: idOrSlug }), CURSOR_STYLES.CURSOR, options),

    getVersion: (idOrSlug: string, version: number, options: RequestScope = {}): Promise<TemplateVersionResource> =>
        transport.request<TemplateVersionResource>(RequestPath(API_PATHS.TEMPLATE_VERSION, { id: idOrSlug, version }), { signal: options.signal, apiKey: options.apiKey }),

    deleteVersion: (idOrSlug: string, version: number, options: RequestScope = {}): Promise<DeletedTemplateVersionResource> =>
        transport.request<DeletedTemplateVersionResource>(RequestPath(API_PATHS.TEMPLATE_VERSION, { id: idOrSlug, version }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    restoreVersion: (idOrSlug: string, version: number, body: TemplateRestoreInput = {}, options: RequestScope = {}): Promise<TemplateRestoredResource> =>
        transport.request<TemplateRestoredResource>(RequestPath(API_PATHS.TEMPLATE_VERSION_RESTORE, { id: idOrSlug, version }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    publish: (idOrSlug: string, options: TemplatePublishOptions = {}): Promise<TemplateVersionResource> =>
        transport.request<TemplateVersionResource>(RequestPath(API_PATHS.TEMPLATE_VERSIONS, { id: idOrSlug }), {
            method: HTTP_METHODS.POST,
            ...(options.expectedVersion === undefined && options.expectedUpdatedAt === undefined ? {} : { body: { expectedVersion: options.expectedVersion, expectedUpdatedAt: options.expectedUpdatedAt } }),
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    preview: (idOrSlug: string, body: TemplatePreviewInput = {}, options: RequestScope = {}): Promise<TemplatePreviewResource> =>
        transport.request<TemplatePreviewResource>(RequestPath(API_PATHS.TEMPLATE_PREVIEW, { id: idOrSlug }), {
            method: HTTP_METHODS.POST,
            body,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getAnalytics: (idOrSlug: string, options: TemplateAnalyticsOptions = {}): Promise<TemplateAnalyticsResource> =>
        transport.request<TemplateAnalyticsResource>(RequestPath(API_PATHS.TEMPLATE_ANALYTICS, { id: idOrSlug }), {
            query: WindowQuery(options),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listSends: async (idOrSlug: string, options: TemplateSendListOptions = {}): Promise<TemplateSendsResource> => {
        const envelope = await transport.request<TemplateSendEnvelope>(
            RequestPath(API_PATHS.TEMPLATE_SENDS, { id: idOrSlug }),
            {
                query: {
                    ...WindowQuery(options),
                    [QUERY_KEYS.PAGE]: options.page,
                    [QUERY_KEYS.PAGE_SIZE]: options.pageSize,
                    [QUERY_KEYS.SEARCH]: options.search,
                    [QUERY_KEYS.SOURCE]: options.source,
                    [QUERY_KEYS.VERSION]: options.version,
                    [QUERY_KEYS.OPENED]: Flag(options.opened),
                    [QUERY_KEYS.CLICKED]: Flag(options.clicked),
                    [QUERY_KEYS.TRACKED]: Flag(options.tracked)
                },
                signal: options.signal,
                apiKey: options.apiKey
            }
        )

        return {
            items: envelope?.data ?? [],
            total: envelope?.total ?? 0,
            page: envelope?.page ?? 1,
            pageSize: envelope?.pageSize ?? 0
        }
    },

    send: (idOrSlug: string, body: TemplateSend, options: SendScope = {}): Promise<SentTemplateEmailResource> =>
        transport.request<SentTemplateEmailResource>(RequestPath(API_PATHS.TEMPLATE_SEND, { id: idOrSlug }), {
            method: HTTP_METHODS.POST,
            body: TemplateSendToWire(body),
            idempotent: true,
            idempotencyKey: options.idempotencyKey,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listImages: (options: ListOptions = {}): Promise<Page<TemplateImageResource>> =>
        FetchPage<TemplateImageResource>(transport, API_PATHS.TEMPLATE_IMAGES, CURSOR_STYLES.CURSOR, options),

    listAllImages: (options: ListOptions = {}): Promise<Array<TemplateImageResource>> =>
        CollectAll<TemplateImageResource>(transport, API_PATHS.TEMPLATE_IMAGES, CURSOR_STYLES.CURSOR, options),

    iterateImages: (options: ListOptions = {}): AsyncGenerator<TemplateImageResource, void, undefined> =>
        IteratePages<TemplateImageResource>(transport, API_PATHS.TEMPLATE_IMAGES, CURSOR_STYLES.CURSOR, options),

    uploadImage: (data: RawBody, options: TemplateImageOptions = {}): Promise<UploadedTemplateImageResource> =>
        transport.request<UploadedTemplateImageResource>(API_PATHS.TEMPLATE_IMAGES, {
            method: HTTP_METHODS.POST,
            query: CropQuery(options.crop),
            raw: data,
            contentType: options.contentType ?? (typeof Blob !== 'undefined' && data instanceof Blob && data.type ? data.type : undefined),
            timeoutMs: ImageTimeout(transport),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    design: (body: TemplateDesignInput, options: RequestScope = {}): Promise<DesignedTemplateResource> =>
        transport.request<DesignedTemplateResource>(API_PATHS.TEMPLATES_DESIGN, {
            method: HTTP_METHODS.POST,
            body,
            timeoutMs: TurnTimeout(transport, {}),
            signal: options.signal,
            apiKey: options.apiKey
        }),

    redesign: (idOrSlug: string, body: TemplateRedesignInput, options: RequestScope = {}): Promise<DesignedTemplateResource> =>
        transport.request<DesignedTemplateResource>(RequestPath(API_PATHS.TEMPLATE_REDESIGN, { id: idOrSlug }), {
            method: HTTP_METHODS.POST,
            body,
            timeoutMs: TurnTimeout(transport, {}),
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Templates