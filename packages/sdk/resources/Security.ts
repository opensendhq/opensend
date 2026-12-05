import type {
    ListOptions,
    Page,
    RequestScope,
    SecurityEventResource,
    SecurityPolicyPatch,
    SecurityPolicyResource,
    StepUpBegin,
    StepUpChallengeResource,
    StepUpStatusResource,
    StepUpVerifiedResource,
    StepUpVerify
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { CollectAll, FetchPage, IteratePages } from '@/core'

import { CURSOR_STYLES, HTTP_METHODS } from '@/data/runtime'

const Security = (transport: Transport) => ({
    listEvents: (options: ListOptions = {}): Promise<Page<SecurityEventResource>> =>
        FetchPage<SecurityEventResource>(transport, API_PATHS.SECURITY_EVENTS, CURSOR_STYLES.CURSOR, options),

    listAllEvents: (options: ListOptions = {}): Promise<Array<SecurityEventResource>> =>
        CollectAll<SecurityEventResource>(transport, API_PATHS.SECURITY_EVENTS, CURSOR_STYLES.CURSOR, options),

    iterateEvents: (options: ListOptions = {}): AsyncGenerator<SecurityEventResource, void, undefined> =>
        IteratePages<SecurityEventResource>(transport, API_PATHS.SECURITY_EVENTS, CURSOR_STYLES.CURSOR, options),

    stepUpStatus: (options: RequestScope = {}): Promise<StepUpStatusResource> =>
        transport.request<StepUpStatusResource>(API_PATHS.SECURITY_STEP_UP, { signal: options.signal, apiKey: options.apiKey }),

    beginStepUp: (body: StepUpBegin = {}, options: RequestScope = {}): Promise<StepUpChallengeResource> =>
        transport.request<StepUpChallengeResource>(API_PATHS.SECURITY_STEP_UP, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    verifyStepUp: (body: StepUpVerify, options: RequestScope = {}): Promise<StepUpVerifiedResource> =>
        transport.request<StepUpVerifiedResource>(API_PATHS.SECURITY_STEP_UP_VERIFY, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getPolicy: (options: RequestScope = {}): Promise<SecurityPolicyResource> =>
        transport.request<SecurityPolicyResource>(API_PATHS.SECURITY_POLICY, { signal: options.signal, apiKey: options.apiKey }),

    updatePolicy: (patch: SecurityPolicyPatch, options: RequestScope = {}): Promise<SecurityPolicyResource> =>
        transport.request<SecurityPolicyResource>(API_PATHS.SECURITY_POLICY, {
            method: HTTP_METHODS.PATCH,
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Security