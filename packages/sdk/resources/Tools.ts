import type { AddressCheckListResource, AddressCheckOptions, AddressCheckResource, AddressesCheck, BimiReportResource, CostEstimateOptions, CostEstimateResource, DeliverabilityReportResource, DkimCheckOptions, DkimReportResource, DmarcReportResource, MxReportResource, RequestScope, SpfReportResource, VerificationCodeRead, VerificationCodeResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const Tools = (transport: Transport) => ({
    checkDmarc: (domain: string, options: RequestScope = {}): Promise<DmarcReportResource> =>
        transport.request<DmarcReportResource>(API_PATHS.TOOLS_DMARC, {
            query: { [QUERY_KEYS.DOMAIN]: domain },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkBimi: (domain: string, options: RequestScope = {}): Promise<BimiReportResource> =>
        transport.request<BimiReportResource>(API_PATHS.TOOLS_BIMI, {
            query: { [QUERY_KEYS.DOMAIN]: domain },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkDeliverability: (domain: string, options: RequestScope = {}): Promise<DeliverabilityReportResource> =>
        transport.request<DeliverabilityReportResource>(API_PATHS.TOOLS_DELIVERABILITY, {
            query: { [QUERY_KEYS.DOMAIN]: domain },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkSpf: (domain: string, options: RequestScope = {}): Promise<SpfReportResource> =>
        transport.request<SpfReportResource>(API_PATHS.TOOLS_SPF, {
            query: { [QUERY_KEYS.DOMAIN]: domain },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkDkim: (domain: string, options: DkimCheckOptions = {}): Promise<DkimReportResource> =>
        transport.request<DkimReportResource>(API_PATHS.TOOLS_DKIM, {
            query: {
                [QUERY_KEYS.DOMAIN]: domain,
                [QUERY_KEYS.SELECTOR]: options.selector
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkMx: (domain: string, options: RequestScope = {}): Promise<MxReportResource> =>
        transport.request<MxReportResource>(API_PATHS.TOOLS_MX, {
            query: { [QUERY_KEYS.DOMAIN]: domain },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    readVerificationCode: (body: VerificationCodeRead, options: RequestScope = {}): Promise<VerificationCodeResource> =>
        transport.request<VerificationCodeResource>(API_PATHS.TOOLS_VERIFICATION_CODE, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkAddress: (email: string, options: AddressCheckOptions = {}): Promise<AddressCheckResource> =>
        transport.request<AddressCheckResource>(API_PATHS.TOOLS_ADDRESS, {
            query: {
                [QUERY_KEYS.EMAIL]: email,
                [QUERY_KEYS.DEEP]: options.deep
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    checkAddresses: (body: AddressesCheck, options: RequestScope = {}): Promise<AddressCheckListResource> =>
        transport.request<AddressCheckListResource>(API_PATHS.TOOLS_ADDRESSES, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    estimateCost: (options: CostEstimateOptions = {}): Promise<CostEstimateResource> =>
        transport.request<CostEstimateResource>(API_PATHS.TOOLS_COST, {
            query: {
                [QUERY_KEYS.SENDS]: options.sends,
                [QUERY_KEYS.RECEIVED]: options.received,
                [QUERY_KEYS.DOMAINS]: options.domains,
                [QUERY_KEYS.PEOPLE]: options.people,
                [QUERY_KEYS.AI_ACTIONS]: options.aiActions,
                [QUERY_KEYS.STORAGE]: options.storage,
                [QUERY_KEYS.API_REQUESTS]: options.apiRequests,
                [QUERY_KEYS.INTERVAL]: options.interval
            },
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Tools