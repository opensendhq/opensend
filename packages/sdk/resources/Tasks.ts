import type {
    DeletedTaskResource,
    Page,
    RequestScope,
    TaskApprovalEdits,
    TaskApprovalListOptions,
    TaskApprovalResource,
    TaskCreate,
    TaskListOptions,
    TaskPatch,
    TaskResource,
    TaskRunDetailResource,
    TaskRunListOptions,
    TaskRunResource,
    TaskRunStart
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'
import RequestPath from '@/core/RequestPath'

import { CURSOR_STYLES, HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const ListQuery = (options: TaskListOptions) => ({
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.CHAT_ID]: options.chatId
})

const RunQuery = (options: TaskRunListOptions) => ({
    [QUERY_KEYS.TASK_ID]: options.taskId,
    [QUERY_KEYS.STATUS]: options.status
})

const ApprovalQuery = (options: TaskApprovalListOptions) => ({
    [QUERY_KEYS.STATUS]: options.status,
    [QUERY_KEYS.RUN_ID]: options.runId,
    [QUERY_KEYS.TASK_ID]: options.taskId
})

const Tasks = (transport: Transport) => ({
    list: (options: TaskListOptions = {}): Promise<Page<TaskResource>> =>
        FetchPage<TaskResource>(transport, API_PATHS.TASKS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    listAll: (options: TaskListOptions = {}): Promise<Array<TaskResource>> =>
        CollectAll<TaskResource>(transport, API_PATHS.TASKS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    iterate: (options: TaskListOptions = {}): AsyncGenerator<TaskResource, void, undefined> =>
        IteratePages<TaskResource>(transport, API_PATHS.TASKS, CURSOR_STYLES.CURSOR, options, ListQuery(options)),

    get: (id: string, options: RequestScope = {}): Promise<TaskResource> =>
        transport.request<TaskResource>(RequestPath(API_PATHS.TASK, { id }), { signal: options.signal, apiKey: options.apiKey }),

    create: (body: TaskCreate, options: RequestScope = {}): Promise<TaskResource> =>
        transport.request<TaskResource>(API_PATHS.TASKS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (id: string, patch: TaskPatch, options: RequestScope = {}): Promise<TaskResource> =>
        transport.request<TaskResource>(RequestPath(API_PATHS.TASK, { id }), {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    delete: (id: string, options: RequestScope = {}): Promise<DeletedTaskResource> =>
        transport.request<DeletedTaskResource>(RequestPath(API_PATHS.TASK, { id }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    pause: (id: string, options: RequestScope = {}): Promise<TaskResource> =>
        transport.request<TaskResource>(RequestPath(API_PATHS.TASK_PAUSE, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    resume: (id: string, options: RequestScope = {}): Promise<TaskResource> =>
        transport.request<TaskResource>(RequestPath(API_PATHS.TASK_RESUME, { id }), {
            method: HTTP_METHODS.POST,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    run: (id: string, options: RequestScope = {}): Promise<TaskRunDetailResource> =>
        transport.request<TaskRunDetailResource>(RequestPath(API_PATHS.TASK_RUN_NOW, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listRuns: (options: TaskRunListOptions = {}): Promise<Page<TaskRunResource>> =>
        FetchPage<TaskRunResource>(transport, API_PATHS.TASK_RUNS, CURSOR_STYLES.CURSOR, options, RunQuery(options)),

    listAllRuns: (options: TaskRunListOptions = {}): Promise<Array<TaskRunResource>> =>
        CollectAll<TaskRunResource>(transport, API_PATHS.TASK_RUNS, CURSOR_STYLES.CURSOR, options, RunQuery(options)),

    iterateRuns: (options: TaskRunListOptions = {}): AsyncGenerator<TaskRunResource, void, undefined> =>
        IteratePages<TaskRunResource>(transport, API_PATHS.TASK_RUNS, CURSOR_STYLES.CURSOR, options, RunQuery(options)),

    getRun: (id: string, options: RequestScope = {}): Promise<TaskRunDetailResource> =>
        transport.request<TaskRunDetailResource>(RequestPath(API_PATHS.TASK_RUN, { id }), { signal: options.signal, apiKey: options.apiKey }),

    startRun: (body: TaskRunStart, options: RequestScope = {}): Promise<TaskRunDetailResource> =>
        transport.request<TaskRunDetailResource>(API_PATHS.TASK_RUNS, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancelRun: (id: string, options: RequestScope = {}): Promise<TaskRunDetailResource> =>
        transport.request<TaskRunDetailResource>(RequestPath(API_PATHS.TASK_RUN_CANCEL, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listApprovals: (options: TaskApprovalListOptions = {}): Promise<Page<TaskApprovalResource>> =>
        FetchPage<TaskApprovalResource>(transport, API_PATHS.TASK_APPROVALS, CURSOR_STYLES.CURSOR, options, ApprovalQuery(options)),

    listAllApprovals: (options: TaskApprovalListOptions = {}): Promise<Array<TaskApprovalResource>> =>
        CollectAll<TaskApprovalResource>(transport, API_PATHS.TASK_APPROVALS, CURSOR_STYLES.CURSOR, options, ApprovalQuery(options)),

    iterateApprovals: (options: TaskApprovalListOptions = {}): AsyncGenerator<TaskApprovalResource, void, undefined> =>
        IteratePages<TaskApprovalResource>(transport, API_PATHS.TASK_APPROVALS, CURSOR_STYLES.CURSOR, options, ApprovalQuery(options)),

    getApproval: (id: string, options: RequestScope = {}): Promise<TaskApprovalResource> =>
        transport.request<TaskApprovalResource>(RequestPath(API_PATHS.TASK_APPROVAL, { id }), { signal: options.signal, apiKey: options.apiKey }),

    approve: (id: string, body: TaskApprovalEdits = {}, options: RequestScope = {}): Promise<TaskApprovalResource> =>
        transport.request<TaskApprovalResource>(RequestPath(API_PATHS.TASK_APPROVAL_APPROVE, { id }), {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    deny: (id: string, options: RequestScope = {}): Promise<TaskApprovalResource> =>
        transport.request<TaskApprovalResource>(RequestPath(API_PATHS.TASK_APPROVAL_DENY, { id }), {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Tasks