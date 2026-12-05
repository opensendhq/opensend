import type {
    EmailCheckAiLevel,
    EmailCheckPhishingLevel,
    EmailCheckSkip,
    EmailCheckSpamLevel
} from '@/ts/emails/EmailCheckLevels'

export type EmailCheckSpamResource = {
    score: number
    level: EmailCheckSpamLevel
    signals: Array<string>
}

export type EmailCheckPhishingResource = {
    score: number
    level: EmailCheckPhishingLevel
    signals: Array<string>
    reasons: Array<string>
}

export type EmailCheckAiResource = {
    score: number | null
    level: EmailCheckAiLevel
    signals: Array<string>
    reasons: Array<string>
    words: number
    skipped: EmailCheckSkip | null
}

export type EmailCheckResource = {
    object: 'email_check'
    spam: EmailCheckSpamResource
    phishing: EmailCheckPhishingResource
    ai: EmailCheckAiResource
}