import type { EmailScanCategory, EmailScanVerdict } from '@/ts/emails/EmailScanLevels'

export type EmailScanSignalsResource = {
    credentials: number
    payment: number
    lure: number
    impersonation: number
    pressure: number
    injection: number
}

export type EmailScanResource = {
    object: 'email_scan'
    verdict: EmailScanVerdict
    confidence: number
    reason: string
    category: EmailScanCategory | null
    injection: boolean
    signals: EmailScanSignalsResource
}
