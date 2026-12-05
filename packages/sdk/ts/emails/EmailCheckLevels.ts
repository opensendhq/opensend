export interface EmailCheckSpamLevels {
    LOW: 'low'
    MEDIUM: 'medium'
    HIGH: 'high'
}

export type EmailCheckSpamLevel = EmailCheckSpamLevels[keyof EmailCheckSpamLevels]

export interface EmailCheckPhishingLevels {
    CLEAR: 'clear'
    CAUTION: 'caution'
    DANGER: 'danger'
}

export type EmailCheckPhishingLevel = EmailCheckPhishingLevels[keyof EmailCheckPhishingLevels]

export interface EmailCheckAiLevels {
    UNKNOWN: 'unknown'
    UNREMARKABLE: 'unremarkable'
    POSSIBLE: 'possible'
    LIKELY: 'likely'
}

export type EmailCheckAiLevel = EmailCheckAiLevels[keyof EmailCheckAiLevels]

export interface EmailCheckSkips {
    TOO_SHORT: 'too-short'
    ENCRYPTED: 'encrypted'
    BULK: 'bulk'
}

export type EmailCheckSkip = EmailCheckSkips[keyof EmailCheckSkips]