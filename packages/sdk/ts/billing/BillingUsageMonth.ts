export type BillingUsageMonth = {
    month: string
    extraSends: number
    extraReceived: number
    extraStorage: number
    extraAiActions: number
    extraAddressChecks: number
    extraApiRequests: number
    sendCents: number
    receivedCents: number
    storageCents: number
    aiCents: number
    addressCheckCents: number
    apiRequestsCents: number
    cents: number
}