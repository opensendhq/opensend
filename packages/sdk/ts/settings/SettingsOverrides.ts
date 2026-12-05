export type SettingsOverrides = {
    signature?: string
    poweredByFooter?: boolean
    trackOpens?: boolean
    trackClicks?: boolean
    externalImages?: boolean
    trustedSenders?: Array<string>
    blockedSenders?: Array<string>
    blockedDomains?: Array<string>
    blockedWords?: Array<string>
    useDefaultBlockedWords?: boolean
    semanticSearch?: boolean
    replySuggestions?: boolean
    knowledgeLearning?: boolean
    marketingSenderName?: string
    marketingPostalAddress?: string
}