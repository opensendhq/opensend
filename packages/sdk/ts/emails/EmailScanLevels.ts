export interface EmailScanVerdicts {
    SAFE: 'safe'
    SUSPICIOUS: 'suspicious'
    PHISHING: 'phishing'
}

export type EmailScanVerdict = EmailScanVerdicts[keyof EmailScanVerdicts]

export interface EmailScanCategories {
    MARKETING: 'marketing'
    OTHER: 'other'
}

export type EmailScanCategory = EmailScanCategories[keyof EmailScanCategories]
