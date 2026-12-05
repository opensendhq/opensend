export type PayAsYouGoState = {
    available: boolean
    enabled: boolean
    suspended: boolean
    enrolled: boolean
    switchedOn: boolean
    viaPlan: boolean
    coversSends: boolean
    coversAiActions: boolean
    coversAddressChecks: boolean
    coversReceived: boolean
    coversStorage: boolean
    coversApiRequests: boolean
    limitCents: number
    spentCents: number
    extraSends: number
    extraAiActions: number
    extraAddressChecks: number
    extraReceived: number
    extraStorage: number
    extraApiRequests: number
    estimatedCents: number
}