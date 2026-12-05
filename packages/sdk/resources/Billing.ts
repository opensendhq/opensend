import type {
    AddOnCheckoutCreate,
    AddOnCheckoutResource,
    AddOnId,
    AddOnListResource,
    AddOnResource,
    BillingAlertListResource,
    BillingCheckoutCreate,
    BillingCheckoutResource,
    BillingCountryListResource,
    BillingDetailsSet,
    BillingHandoff,
    BillingInvoiceDetailsResource,
    BillingInvoiceLinkResource,
    BillingInvoiceListOptions,
    BillingInvoiceListResource,
    BillingPlanListResource,
    BillingPortalResource,
    BillingResource,
    BillingUsageOptions,
    BillingUsageResource,
    PayAsYouGoConfirmationResource,
    PayAsYouGoLimitResource,
    PayAsYouGoLimitSet,
    PayAsYouGoResource,
    PayAsYouGoSet,
    PayAsYouGoSwitchResource,
    RequestScope
} from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

import { ToInstant } from '@/resources/emails/ToWire'

const Billing = (transport: Transport) => ({
    get: (options: RequestScope = {}): Promise<BillingResource> =>
        transport.request<BillingResource>(API_PATHS.BILLING, { signal: options.signal, apiKey: options.apiKey }),

    listPlans: (options: RequestScope = {}): Promise<BillingPlanListResource> =>
        transport.request<BillingPlanListResource>(API_PATHS.BILLING_PLANS, { signal: options.signal, apiKey: options.apiKey }),

    getUsage: (options: BillingUsageOptions = {}): Promise<BillingUsageResource> =>
        transport.request<BillingUsageResource>(API_PATHS.BILLING_USAGE, {
            query: {
                [QUERY_KEYS.DAYS]: options.days,
                [QUERY_KEYS.SINCE]: ToInstant(options.since),
                [QUERY_KEYS.UNTIL]: ToInstant(options.until)
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAlerts: (options: RequestScope = {}): Promise<BillingAlertListResource> =>
        transport.request<BillingAlertListResource>(API_PATHS.BILLING_ALERTS, { signal: options.signal, apiKey: options.apiKey }),

    listCountries: (options: RequestScope = {}): Promise<BillingCountryListResource> =>
        transport.request<BillingCountryListResource>(API_PATHS.BILLING_COUNTRIES, { signal: options.signal, apiKey: options.apiKey }),

    getPayAsYouGo: (options: RequestScope = {}): Promise<PayAsYouGoResource> =>
        transport.request<PayAsYouGoResource>(API_PATHS.BILLING_PAY_AS_YOU_GO, { signal: options.signal, apiKey: options.apiKey }),

    setPayAsYouGo: (body: PayAsYouGoSet, options: RequestScope = {}): Promise<PayAsYouGoSwitchResource> =>
        transport.request<PayAsYouGoSwitchResource>(API_PATHS.BILLING_PAY_AS_YOU_GO, {
            method: HTTP_METHODS.PATCH,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    setPayAsYouGoLimit: (body: PayAsYouGoLimitSet, options: RequestScope = {}): Promise<PayAsYouGoLimitResource> =>
        transport.request<PayAsYouGoLimitResource>(API_PATHS.BILLING_PAY_AS_YOU_GO_LIMIT, {
            method: HTTP_METHODS.PUT,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    confirmPayAsYouGo: (options: RequestScope = {}): Promise<PayAsYouGoConfirmationResource> =>
        transport.request<PayAsYouGoConfirmationResource>(API_PATHS.BILLING_PAY_AS_YOU_GO_CONFIRM, {
            method: HTTP_METHODS.POST,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    startCheckout: (body: BillingCheckoutCreate, options: RequestScope = {}): Promise<BillingCheckoutResource> =>
        transport.request<BillingCheckoutResource>(API_PATHS.BILLING_CHECKOUT, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listAddOns: (options: RequestScope = {}): Promise<AddOnListResource> =>
        transport.request<AddOnListResource>(API_PATHS.BILLING_ADD_ONS, { signal: options.signal, apiKey: options.apiKey }),

    startAddOnCheckout: (body: AddOnCheckoutCreate, options: RequestScope = {}): Promise<AddOnCheckoutResource> =>
        transport.request<AddOnCheckoutResource>(API_PATHS.BILLING_ADD_ON_CHECKOUT, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    cancelAddOn: (addOn: AddOnId, options: RequestScope = {}): Promise<AddOnResource> =>
        transport.request<AddOnResource>(RequestPath(API_PATHS.BILLING_ADD_ON, { addOn }), {
            method: HTTP_METHODS.DELETE,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    openPortal: (body: BillingHandoff = {}, options: RequestScope = {}): Promise<BillingPortalResource> =>
        transport.request<BillingPortalResource>(API_PATHS.BILLING_PORTAL, {
            method: HTTP_METHODS.POST,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        }),

    listInvoices: (options: BillingInvoiceListOptions = {}): Promise<BillingInvoiceListResource> =>
        transport.request<BillingInvoiceListResource>(API_PATHS.BILLING_INVOICES, {
            query: {
                [QUERY_KEYS.PAGE]: options.page,
                [QUERY_KEYS.LIMIT]: options.limit,
                [QUERY_KEYS.SORT]: options.sort,
                [QUERY_KEYS.SEARCH]: options.search
            },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    getInvoice: (orderId: string, options: RequestScope = {}): Promise<BillingInvoiceLinkResource> =>
        transport.request<BillingInvoiceLinkResource>(RequestPath(API_PATHS.BILLING_INVOICE, { orderId }), {
            signal: options.signal,
            apiKey: options.apiKey
        }),

    saveInvoiceDetails: (orderId: string, body: BillingDetailsSet, options: RequestScope = {}): Promise<BillingInvoiceDetailsResource> =>
        transport.request<BillingInvoiceDetailsResource>(RequestPath(API_PATHS.BILLING_INVOICE_DETAILS, { orderId }), {
            method: HTTP_METHODS.PUT,
            body,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Billing