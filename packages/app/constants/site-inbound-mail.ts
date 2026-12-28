import { m } from '@repo/messages/paraglide/messages'

export const SITE_INBOUND_AGES = (): string[] => [
  m['homepage.send.now'](),
  m['homepage.console.sentMinutes']({ count: 2 }),
  m['homepage.console.sentMinutes']({ count: 14 }),
  m['homepage.console.sentHour'](),
  m['homepage.console.sentHours']({ count: 3 }),
  m['homepage.console.sentYesterday'](),
]

export const SITE_INBOUND_EMAIL_ID: string = 'in_01'

export const SITE_INBOUND_EMAIL_SENDER: string = 'Grace Hopper <grace@customer.example>'

export const SITE_INBOUND_EMAIL_TO: string = 'support@mail.example.com'

export const SITE_INBOUND_EMAIL_SUBJECT: string = 'A question about my invoice'

export const SITE_INBOUND_EMAIL_DOMAIN: string = 'mail.example.com'

export const SITE_INBOUND_EMAIL_RECEIVED: string = '27 Nov 2026, 09:30'

export const SITE_INBOUND_EMAIL_FILE: string = 'invoice-october.pdf'

export const SITE_INBOUND_EMAIL_FILE_BYTES: number = 41_213

export const SITE_INBOUND_EMAIL_FILE_TYPE: string = 'application/pdf'

export const SITE_INBOUND_EMAIL_HTML: string =
  '<p>Hello, could you send the invoice for November again?</p><p>Thanks, Grace</p>'
