import { DASHBOARD_REFUSALS } from '@repo/api/constants/dashboard-sets'
import type { SmtpLimits } from '#server/types/interfaces/smtp'
import type { SmtpTestRefusal } from '#server/types/interfaces/smtp-tests'
import { SMTP_LIMITS } from '#server/constants/smtp'

export const SMTP_TEST_HOST: string = '127.0.0.1'

export const SMTP_TEST_ANY_PORT: string = '0'

export const SMTP_TEST_NAME: string = 'mail.example.com'

export const SMTP_TEST_TEMP_PREFIX: string = 'smtp-test-'

export const SMTP_TEST_OPENSSL: string = 'openssl'

export const SMTP_TEST_CERT_FILE: string = 'cert.pem'

export const SMTP_TEST_KEY_FILE: string = 'key.pem'

export const smtpTestCertificateArgs = (key: string, cert: string, subject: string): string[] => [
  'req',
  '-x509',
  '-newkey',
  'rsa:2048',
  '-nodes',
  '-days',
  '1',
  '-subj',
  subject,
  '-keyout',
  key,
  '-out',
  cert,
]

export const SMTP_TEST_REPLY_LAST: RegExp = /^\d{3}(?: |$)/

export const SMTP_TEST_LINE_END: string = '\r\n'

export const SMTP_TEST_SENDER: string = 'Acme <hello@mail.example.com>'

export const SMTP_TEST_SENDER_ADDRESS: string = 'hello@mail.example.com'

export const SMTP_TEST_ADA: string = 'ada@example.com'

export const SMTP_TEST_BOB: string = 'bob@example.com'

export const SMTP_TEST_HIDDEN: string = 'hidden@example.com'

export const SMTP_TEST_DROPPED: string = 'dropped@example.com'

export const SMTP_TEST_SUBJECT: string = 'Your receipt for November'

export const SMTP_TEST_TEXT: string = 'Thanks for your order.\n.A line that starts with a dot.\n'

export const SMTP_TEST_HTML: string = '<p>Thanks for your order.</p>'

export const SMTP_TEST_FILE_NAME: string = 'receipt.txt'

export const SMTP_TEST_FILE_TEXT: string = 'Order 1042: 2 items'

export const SMTP_TEST_FILE_TYPE: string = 'text/plain'

export const SMTP_TEST_LOGO_NAME: string = 'logo.png'

export const SMTP_TEST_LOGO_ID: string = 'logo'

export const SMTP_TEST_LOGO_TYPE: string = 'image/png'

export const SMTP_TEST_LOGO_BASE64: string =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

export const SMTP_TEST_LOGO_HTML: string = '<p><img src="cid:logo" alt="Acme"></p>'

export const SMTP_TEST_THREAD: string[] = Array.from(
  { length: 60 },
  (_, index) => `<message-number-${index}@example.net>`,
)

export const SMTP_TEST_ORDER_HEADER: string = 'X-Order-Number'

export const SMTP_TEST_ORDER: string = '1042'

export const SMTP_TEST_IDEMPOTENCY_KEY: string = 'receipt-1042'

export const SMTP_TEST_MISSING_TOPIC: string = 'top_missing'

export const SMTP_TEST_BAD_KEY: string = 'os_live_this_is_not_a_key_of_this_server'

export const SMTP_TEST_GOOD_KEY: string = 'os_live_a_key_the_stand_in_takes'

export const SMTP_TEST_KEY_NAME: string = 'Relay'

export const SMTP_TEST_ONE_EMAIL: string = 'transactional=1'

export const SMTP_TEST_REMOTE_PEER: string = '203.0.113.7'

export const SMTP_TEST_PROXY_RANGE: string = '203.0.113.0/24'

export const SMTP_TEST_EMAIL_ID: string = 'em_relayed'

export const SMTP_TEST_STATUS: string = 'queued'

export const SMTP_TEST_MODE: string = 'live'

export const SMTP_TEST_REFUSAL: string = 'The key may not do this.'

export const SMTP_TEST_REQUEST_ID: string = 'req_standin'

export const SMTP_TEST_SLOW_MS: number = 150

export const SMTP_TEST_WAIT_MS: number = 50

export const SMTP_TEST_IDLE_MS: number = 200

export const SMTP_TEST_SMALL: SmtpLimits = {
  ...SMTP_LIMITS,
  messageBytes: 2048,
  recipients: 2,
  commands: 12,
  authFailures: 2,
  connections: 2,
  deliveries: 2,
}

export const SMTP_TEST_LONG_LINE: number = 1200

export const SMTP_TEST_SHORT_IDLE: SmtpLimits = { ...SMTP_LIMITS, idleMs: SMTP_TEST_IDLE_MS }

export const SMTP_TEST_TOO_BIG: number = SMTP_TEST_SMALL.messageBytes + 1

export const SMTP_TEST_IDS: RegExp = /\bem_[A-Za-z0-9]+/g

export const SMTP_TEST_SIMPLE: string[] = [
  `From: ${SMTP_TEST_SENDER}`,
  `To: ${SMTP_TEST_ADA}`,
  `Subject: ${SMTP_TEST_SUBJECT}`,
  '',
  SMTP_TEST_FILE_TEXT,
]

export const SMTP_TEST_STUFFED: string[] = [...SMTP_TEST_SIMPLE, '..stuffed']

export const SMTP_TEST_UNSTUFFED: string = `${SMTP_TEST_FILE_TEXT}\n.stuffed`

export const SMTP_TEST_HELLO: string[] = [
  `250-${SMTP_TEST_NAME}`,
  `250-SIZE ${SMTP_LIMITS.messageBytes}`,
  '250-8BITMIME',
  '250-PIPELINING',
  '250-ENHANCEDSTATUSCODES',
  '250 AUTH PLAIN LOGIN',
]

export const SMTP_TEST_PIPELINED: string[] = [
  `MAIL FROM:<${SMTP_TEST_SENDER_ADDRESS}> SIZE=100 BODY=8BITMIME`,
  `RCPT TO:<${SMTP_TEST_ADA}>`,
  `RCPT TO:<${SMTP_TEST_BOB}>`,
  'DATA',
  '',
]

export const SMTP_TEST_FILLER_LINES: number = 40

export const SMTP_TEST_FILLER_WIDTH: number = 70

export const SMTP_TEST_REFUSALS: SmtpTestRefusal[] = [
  { status: 401, code: 'unauthorized', reply: '535 5.7.8' },
  { status: 403, code: 'forbidden', reply: '554 5.7.1' },
  { status: 413, code: 'validation_error', reply: '552 5.3.4' },
  { status: 422, code: 'validation_error', reply: '554 5.6.0' },
  { status: 409, code: DASHBOARD_REFUSALS.IDEMPOTENCY_MISMATCH, reply: '554 5.6.0' },
  { status: 409, code: DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY, reply: '451 4.3.0' },
  { status: 409, code: DASHBOARD_REFUSALS.SEND_UNSURE, reply: '554 5.6.0' },
  { status: 429, code: 'rate_limited', reply: '451 4.7.0' },
  { status: 503, code: 'unavailable', reply: '451 4.3.0' },
]
