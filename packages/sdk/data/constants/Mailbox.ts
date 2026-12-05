export interface ThreadSummaryStates {
    READY: 'ready'
    PENDING: 'pending'
    FAILED: 'failed'
    NONE: 'none'
}

export const THREAD_SUMMARY_STATES: ThreadSummaryStates = {
    READY: 'ready',
    PENDING: 'pending',
    FAILED: 'failed',
    NONE: 'none'
}

export interface ReplySuggestionStates {
    READY: 'ready'
    PENDING: 'pending'
    NONE: 'none'
}

export const REPLY_SUGGESTION_STATES: ReplySuggestionStates = {
    READY: 'ready',
    PENDING: 'pending',
    NONE: 'none'
}

export interface MailServices {
    PLATFORM: 'platform'
    GMAIL: 'gmail'
    OUTLOOK: 'outlook'
    ICLOUD: 'icloud'
    YAHOO: 'yahoo'
    PROTON: 'proton'
    ZOHO: 'zoho'
    FASTMAIL: 'fastmail'
    OPENEMAIL: 'openemail'
    RESEND: 'resend'
    SENDGRID: 'sendgrid'
    MAILGUN: 'mailgun'
    POSTMARK: 'postmark'
    MAILCHIMP: 'mailchimp'
    BREVO: 'brevo'
    SPARKPOST: 'sparkpost'
    HUBSPOT: 'hubspot'
    AMAZON_SES: 'amazon-ses'
}

export const MAIL_SERVICES: MailServices = {
    PLATFORM: 'platform',
    GMAIL: 'gmail',
    OUTLOOK: 'outlook',
    ICLOUD: 'icloud',
    YAHOO: 'yahoo',
    PROTON: 'proton',
    ZOHO: 'zoho',
    FASTMAIL: 'fastmail',
    OPENEMAIL: 'openemail',
    RESEND: 'resend',
    SENDGRID: 'sendgrid',
    MAILGUN: 'mailgun',
    POSTMARK: 'postmark',
    MAILCHIMP: 'mailchimp',
    BREVO: 'brevo',
    SPARKPOST: 'sparkpost',
    HUBSPOT: 'hubspot',
    AMAZON_SES: 'amazon-ses'
}