import type { BounceAgain, BounceReceiver } from '@/types/types/bounce-codes'

export interface BounceReceivers {
  GMAIL: 'gmail'
  MICROSOFT: 'microsoft'
  OUTLOOK: 'outlook'
  YAHOO: 'yahoo'
  APPLE: 'apple'
  XFINITY: 'xfinity'
  GMX: 'gmx'
  IONOS: 'ionos'
  T_ONLINE: 't-online'
  AMAZON: 'amazon'
  ANY: 'any'
}

export interface BounceAgains {
  CHANGE: 'change'
  SIGN_IN: 'sign-in'
  ROOM: 'room'
  LIMIT: 'limit'
  SERVER: 'server'
  LATER: 'later'
  WAIT: 'wait'
}

export interface BounceCode {
  id: string
  reply: string
  enhanced: string | null
  enhancedLast?: string
  also?: string[]
  receiver: BounceReceiver
  lasting: boolean
  again?: BounceAgain
  texts: string[]
  title: string
  means: string
  fix: string
  source: string
  page?: string
}

export interface BounceSource {
  name: string
  by: string
  to: string
}

export interface BounceSources {
  AMAZON_SMTP: BounceSource
  AMAZON_ERRORS: BounceSource
  GOOGLE_LIST: BounceSource
  GOOGLE_GUIDELINES: BounceSource
  GOOGLE_FAQ: BounceSource
  GOOGLE_BLOCKS: BounceSource
  GOOGLE_NOT_AUTHORIZED: BounceSource
  GOOGLE_DMARC: BounceSource
  GOOGLE_BOUNCED: BounceSource
  GOOGLE_LIMITS: BounceSource
  GOOGLE_ATTACHMENTS: BounceSource
  GOOGLE_RECEIVING: BounceSource
  GOOGLE_BLOCKED_FILES: BounceSource
  GOOGLE_FORWARDING: BounceSource
  GOOGLE_RELAY_ERRORS: BounceSource
  GOOGLE_APP_PASSWORDS: BounceSource
  GOOGLE_DEVICES: BounceSource
  GOOGLE_STORAGE: BounceSource
  MICROSOFT_LIST: BounceSource
  MICROSOFT_RULES: BounceSource
  MICROSOFT_5_0_350: BounceSource
  MICROSOFT_5_1_1: BounceSource
  MICROSOFT_5_1_8: BounceSource
  MICROSOFT_5_1_10: BounceSource
  MICROSOFT_5_4_1: BounceSource
  MICROSOFT_EDGE_BLOCKING: BounceSource
  MICROSOFT_5_4_14: BounceSource
  MICROSOFT_HOPS: BounceSource
  MICROSOFT_4_4_7: BounceSource
  MICROSOFT_4_7_500: BounceSource
  MICROSOFT_5_2_2: BounceSource
  MICROSOFT_QUOTA: BounceSource
  MICROSOFT_5_7_1: BounceSource
  MICROSOFT_5_7_23: BounceSource
  MICROSOFT_5_7_57: BounceSource
  MICROSOFT_5_7_64: BounceSource
  MICROSOFT_5_7_133: BounceSource
  MICROSOFT_5_7_134: BounceSource
  MICROSOFT_5_7_367: BounceSource
  MICROSOFT_5_7_708: BounceSource
  MICROSOFT_DELIST: BounceSource
  MICROSOFT_DEVICES: BounceSource
  MICROSOFT_SMTP_AUTH: BounceSource
  MICROSOFT_BASIC_AUTH: BounceSource
  MICROSOFT_BASIC_AUTH_DATES: BounceSource
  MICROSOFT_BASIC_AUTH_REMINDER: BounceSource
  MICROSOFT_SIGN_IN_REPORT: BounceSource
  MICROSOFT_FORWARDING: BounceSource
  MICROSOFT_LIMITS: BounceSource
  MICROSOFT_SPAM_REPORT: BounceSource
  MICROSOFT_GMAIL_REPORT: BounceSource
  OUTLOOK_5_7_515: BounceSource
  OUTLOOK_BULK: BounceSource
  OUTLOOK_5_7_515_REPORT: BounceSource
  OUTLOOK_TROUBLESHOOTING: BounceSource
  OUTLOOK_POLICIES: BounceSource
  OUTLOOK_BLOCK_REPORT: BounceSource
  OUTLOOK_STORAGE: BounceSource
  OUTLOOK_SPAM_REPORT: BounceSource
  HETZNER: BounceSource
  YAHOO_LIST: BounceSource
  YAHOO_FAQ: BounceSource
  YAHOO_BEST: BounceSource
  YAHOO_5_7_9: BounceSource
  SENDGRID_YAHOO: BounceSource
  APPLE: BounceSource
  APPLE_REPORT: BounceSource
  XFINITY: BounceSource
  GMX: BounceSource
  IONOS: BounceSource
  T_ONLINE: BounceSource
  SPAMHAUS_CODES: BounceSource
  SPAMHAUS_MIRRORS: BounceSource
  SPAMHAUS_PBL: BounceSource
  SPAMHAUS_CSS: BounceSource
  SPAMHAUS_SBL: BounceSource
  SPAMHAUS_XBL: BounceSource
  POSTFIX_PARAMETERS: BounceSource
  POSTFIX_QUEUE: BounceSource
  POSTFIX_DOMAINS: BounceSource
  POSTFIX_CHECKS: BounceSource
  POSTFIX_SIGN_IN: BounceSource
  POSTGREY: BounceSource
  AXWAY_GREYLISTING: BounceSource
  ESET_GREYLISTING: BounceSource
  FORTINET_5_7_26: BounceSource
  FORTINET_5_7_57: BounceSource
  SURBL: BounceSource
  CPANEL_GREYLISTING: BounceSource
  DOVECOT_QUOTA: BounceSource
  IANA_CODES: BounceSource
  RFC_2308: BounceSource
  RFC_3463: BounceSource
  RFC_4954: BounceSource
  RFC_5321_REPLIES: BounceSource
  RFC_5321_CODES: BounceSource
  RFC_5321_RETRIES: BounceSource
  RFC_5321_LOOPS: BounceSource
  RFC_5321_MX: BounceSource
  RFC_5322: BounceSource
  RFC_6647: BounceSource
  RFC_7208_ONE: BounceSource
  RFC_7208_LIMIT: BounceSource
  RFC_7505: BounceSource
  RFC_9989: BounceSource
  RFC_9989_ALIGNED: BounceSource
  RFC_9989_REJECT: BounceSource
}
