import type { FakeOpenEmailLimits } from '#api/types/interfaces/fake-open-email'

export const FAKE_OPEN_EMAIL_ACCOUNT: string = 'acc_01'

export const FAKE_OPEN_EMAIL_TOKEN: string = 'token-of-the-account'

export const FAKE_OPEN_EMAIL_OK: number = 200

export const FAKE_OPEN_EMAIL_MIXED: number = 207

export const FAKE_OPEN_EMAIL_OWNERSHIP: string = 'ownership'

export const FAKE_OPEN_EMAIL_SENDING: string = 'send'

export const FAKE_OPEN_EMAIL_RECEIVING: string = 'receive'

export const FAKE_OPEN_EMAIL_PUBLISHED_JOIN: string = ':'

export const FAKE_OPEN_EMAIL_NO_LIMITS: FakeOpenEmailLimits = {
  mailboxHour: null,
  mailboxDay: null,
  accountHour: null,
  accountDay: null,
}

export const FAKE_OPEN_EMAIL_RESERVED_HEADERS: readonly string[] = [
  'bcc',
  'cc',
  'content-disposition',
  'content-id',
  'content-transfer-encoding',
  'content-type',
  'date',
  'from',
  'in-reply-to',
  'message-id',
  'mime-version',
  'references',
  'reply-to',
  'subject',
  'to',
]

export const FAKE_OPEN_EMAIL_RECIPIENT_FIELDS: readonly string[] = ['to', 'cc', 'bcc']

export const FAKE_OPEN_EMAIL_PUBLIC_URL: RegExp = /^https:\/\/[^/]+\.[^/]+/

export const FAKE_OPEN_EMAIL_PRIVATE_HOST: RegExp =
  /(^|\.)localhost$|\.local$|\.internal$|^10\.|^127\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\./

export const FAKE_OPEN_EMAIL_TRACE_HEADERS: readonly string[] = [
  'authentication-results',
  'x-openemail-authentication-results',
  'x-openemail-junk',
  'received',
  'return-path',
  'dkim-signature',
  'arc-seal',
  'arc-message-signature',
  'arc-authentication-results',
  'x-envelope-from',
  'x-envelope-to',
]

export const FAKE_OPEN_EMAIL_HEADERS_MAX: number = 25

export const FAKE_OPEN_EMAIL_BAD_CONTENT_TYPE: RegExp = /[;"\\]/

export const FAKE_OPEN_EMAIL_DOMAIN_FIELDS: readonly string[] = [
  'domain',
  'enabled',
  'sendOnly',
  'receiveOnly',
  'aliasOf',
  'subaddressing',
]

export const FAKE_OPEN_EMAIL_SIGN_USES: KeyUsage[] = ['sign']

export const FAKE_OPEN_EMAIL_HEX_RADIX: number = 16

export const FAKE_OPEN_EMAIL_HEX_PAD: number = 2

export const FAKE_OPEN_EMAIL_ID_PAD: number = 4

export const FAKE_OPEN_EMAIL_PAGE: number = 100

export const FAKE_OPEN_EMAIL_KEY_MAX: number = 128

export const FAKE_OPEN_EMAIL_DELIVERY_RESERVED: string = '#'

export const FAKE_OPEN_EMAIL_ACCOUNT_COUNT: string = 'account'
