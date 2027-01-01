import { PRODUCT_API_URL } from '@repo/api/constants/product-config'
import type { SimpleParserOptions } from 'mailparser'
import type { BinaryToTextEncoding } from 'node:crypto'
import {
  DASHBOARD_SMTP_AGENT,
  DASHBOARD_SMTP_AUTH_FAILURES,
  DASHBOARD_SMTP_COMMANDS,
  DASHBOARD_SMTP_CONNECTIONS,
  DASHBOARD_SMTP_DELIVERIES,
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_IDLE_MS,
  DASHBOARD_SMTP_LINE_BYTES,
  DASHBOARD_SMTP_MESSAGE_BYTES,
  DASHBOARD_SMTP_RECIPIENTS,
  DASHBOARD_SMTP_TOPIC_HEADER,
} from '@repo/api/constants/dashboard-smtp'
import { SERVER_VERSION } from '#server/constants/server'
import type {
  SmtpBodyTypes,
  SmtpEnvNames,
  SmtpKeyChecks,
  SmtpLimits,
  SmtpMechanisms,
  SmtpPhases,
  SmtpProblems,
  SmtpReply,
  SmtpStatus,
  SmtpVerbs,
} from '#server/types/interfaces/smtp'

export const SMTP_ENV: SmtpEnvNames = {
  PORT: 'SERVER_SMTP_PORT',
  HOST: 'SERVER_SMTP_HOST',
  CERT: 'SERVER_SMTP_CERT',
  KEY: 'SERVER_SMTP_KEY',
  PLAIN_PORT: 'SERVER_SMTP_PLAIN_PORT',
  PLAIN_HOST: 'SERVER_SMTP_PLAIN_HOST',
  API_URL: 'SERVER_SMTP_API_URL',
}

export const SMTP_PHASES: SmtpPhases = {
  COMMAND: 'command',
  AUTH_PLAIN: 'auth_plain',
  AUTH_USER: 'auth_user',
  AUTH_PASSWORD: 'auth_password',
  DATA: 'data',
  BUSY: 'busy',
  CLOSED: 'closed',
}

export const SMTP_VERBS: SmtpVerbs = {
  EHLO: 'EHLO',
  HELO: 'HELO',
  AUTH: 'AUTH',
  MAIL: 'MAIL',
  RCPT: 'RCPT',
  DATA: 'DATA',
  RSET: 'RSET',
  NOOP: 'NOOP',
  QUIT: 'QUIT',
  VRFY: 'VRFY',
  STARTTLS: 'STARTTLS',
}

export const SMTP_MECHANISMS: SmtpMechanisms = {
  PLAIN: 'PLAIN',
  LOGIN: 'LOGIN',
}

export const SMTP_KEY_CHECKS: SmtpKeyChecks = {
  GOOD: 'good',
  BAD: 'bad',
  UNKNOWN: 'unknown',
}

export const SMTP_BODY_TYPES: SmtpBodyTypes = {
  BIT7: '7BIT',
  BIT8MIME: '8BITMIME',
}

export const SMTP_LIMITS: SmtpLimits = {
  lineBytes: DASHBOARD_SMTP_LINE_BYTES,
  messageBytes: DASHBOARD_SMTP_MESSAGE_BYTES,
  recipients: DASHBOARD_SMTP_RECIPIENTS,
  commands: DASHBOARD_SMTP_COMMANDS,
  authFailures: DASHBOARD_SMTP_AUTH_FAILURES,
  idleMs: DASHBOARD_SMTP_IDLE_MS,
  connections: DASHBOARD_SMTP_CONNECTIONS,
  deliveries: DASHBOARD_SMTP_DELIVERIES,
}

export const SMTP_PARSER: SimpleParserOptions = {
  skipHtmlToText: true,
  skipTextToHtml: true,
  skipTextLinks: true,
  skipImageLinks: true,
  keepCidLinks: true,
  ignoreEmbedded: true,
  keepDeliveryStatus: true,
  checksumAlgo: false,
}

export const SMTP_INSTRUCTION_HEADERS: Set<string> = new Set([
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER.toLowerCase(),
  DASHBOARD_SMTP_TOPIC_HEADER.toLowerCase(),
])

export const SMTP_REFERENCES_HEADER: string = 'references'

export const SMTP_REFERENCES_MAX: number = 998

export const SMTP_PLAIN_NAME: RegExp = /^[A-Za-z0-9 !#$%&'*+\-/=?^_`{|}~]+$/

export const SMTP_NAME_ESCAPES: RegExp = /(["\\])/g

export const SMTP_NAME_ESCAPED: string = '\\$1'

export const SMTP_QUOTE: string = '"'

export const SMTP_LINE_BREAKS: RegExp = /[\r\n]+/g

export const SMTP_KEY_SHAPE: RegExp = /^[\x21-\x7e]{1,512}$/

export const SMTP_CONTENT_START: number = 65_536

export const SMTP_EMPTY: Buffer = Buffer.alloc(0)

export const SMTP_EMPTY_RESPONSE: string = '='

export const SMTP_CERT_CHECK_MS: number = 3_600_000

export const SMTP_API_TIMEOUT_MS: number = 120_000

export const SMTP_STOP_GRACE_MS: number = 8_000

export const SMTP_PROBE_HOST: string = '127.0.0.1'

export const SMTP_PROBE_PORT: number = 0

export const SMTP_TLS_ERROR: string = 'ERR_BORINGSSL'

export const SMTP_TLS_ERROR_PREFIX: string = 'ERR_OSSL_'

export const SMTP_LINE_END: string = '\r\n'

export const SMTP_LINE_END_BYTES: number = 2

export const SMTP_CARRIAGE_RETURN: number = 13

export const SMTP_DOT: string = '.'

export const SMTP_SPACE: string = ' '

export const SMTP_CONTINUED: string = '-'

export const SMTP_PARAM_SEPARATOR: string = '='

export const SMTP_PARAM_SIZE: string = 'SIZE'

export const SMTP_PARAM_BODY: string = 'BODY'

export const SMTP_PARAM_AUTH: string = 'AUTH'

export const SMTP_AUTH_CANCEL: string = '*'

export const SMTP_PLAIN_SEPARATOR: string = '\u0000'

export const SMTP_PLAIN_PARTS: number = 3

export const SMTP_BASE64_GROUP: number = 4

export const SMTP_EXTENSIONS: string[] = ['8BITMIME', 'PIPELINING', 'ENHANCEDSTATUSCODES']

export const SMTP_SIZE_EXTENSION: string = 'SIZE'

export const SMTP_AUTH_EXTENSION: string = 'AUTH PLAIN LOGIN'

export const SMTP_COMMAND_ARGUMENT: RegExp = /^(\S+)(?:\s+(.*))?$/

export const SMTP_MAIL_ARGUMENT: RegExp = /^FROM:\s*<([^<>]*)>(?:\s+(.*))?$/i

export const SMTP_RCPT_ARGUMENT: RegExp = /^TO:\s*<([^<>]*)>(?:\s+(.*))?$/i

export const SMTP_MAILBOX: RegExp = /^[^\s<>()[\]\\,;:@"]+@[^\s<>()[\]\\,;:@"]+$/

export const SMTP_WHITESPACE: RegExp = /\s+/

export const SMTP_REPLY_UNSAFE: RegExp = /[^\x20-\x7e]+/g

export const SMTP_FILENAME_UNSAFE: RegExp = /[/\\\r\n]/g

export const SMTP_FILENAME_SAFE: string = '_'

export const SMTP_HEADER_FOLD: RegExp = /\r?\n[ \t]*/g

export const SMTP_HEADER_COLON: string = ':'

export const SMTP_CONTENT_HEADERS: string = 'content-'

export const SMTP_REPLY_TEXT_MAX: number = 400

export const SMTP_USER_AGENT: string = `${DASHBOARD_SMTP_AGENT}${SERVER_VERSION}`

export const SMTP_BEARER: string = 'Bearer '

export const SMTP_JSON_TYPE: string = 'application/json'

export const SMTP_CHECK_PARAM: string = 'namespace'

export const SMTP_SPLIT_KEY_SEPARATOR: string = ':'

export const SMTP_SPLIT_KEY_LENGTH: number = 16

export const SMTP_HASH: string = 'sha256'

export const SMTP_HEX: BinaryToTextEncoding = 'hex'

export const SMTP_BASE64: BufferEncoding = 'base64'

export const SMTP_RAW: BufferEncoding = 'latin1'

export const SMTP_TEXT: BufferEncoding = 'utf8'

export const SMTP_SERVER_ERROR: number = 500

export const SMTP_UNAUTHORIZED: number = 401

export const SMTP_REFUSALS: Record<number, SmtpStatus> = {
  401: { code: 535, enhanced: '5.7.8' },
  403: { code: 554, enhanced: '5.7.1' },
  413: { code: 552, enhanced: '5.3.4' },
  429: { code: 451, enhanced: '4.7.0' },
}

export const SMTP_ACCEPTED: SmtpStatus = { code: 250, enhanced: '2.0.0' }

export const SMTP_REFUSED: SmtpStatus = { code: 554, enhanced: '5.6.0' }

export const SMTP_TRY_AGAIN: SmtpStatus = { code: 451, enhanced: '4.3.0' }

export const SMTP_UNREACHABLE: SmtpStatus = { code: 451, enhanced: '4.4.1' }

export const SMTP_REFUSED_TEXT: string = 'The API refused the message'

export const SMTP_API_DOWN_TEXT: string = 'The API could not take the message right now. Try again later'

export const SMTP_UNREACHABLE_TEXT: string = 'The API could not be reached. Try again later'

export const SMTP_PROBLEMS: SmtpProblems = {
  needsCertificate: (port, cert, key) =>
    `${port} turns on SMTP with TLS, which needs ${cert} and ${key}: the certificate and its private key, as PEM files.`,
  unreadable: (cert, key, reason) =>
    `The certificate in ${cert} and the key in ${key} could not be read (${reason}). SMTP with TLS needs both, as PEM files that the server can read.`,
  samePorts: (port, plainPort) => `${port} and ${plainPort} must be different ports.`,
  noPort: (port, plainPort) => `The relay needs ${port}, ${plainPort} or both.`,
  notApiUrl: (variable, value) =>
    `${variable} is "${value}", and it must be the address of the API, such as ${PRODUCT_API_URL}.`,
  notBound: (variable, port, reason) =>
    `${variable} asks for port ${port}, which could not be taken (${reason}). Another program may hold it, or a port under 1024 may need the right to bind it.`,
}

export const SMTP_OK: SmtpReply = { code: 250, enhanced: '2.0.0', lines: ['OK'] }

export const SMTP_RESET: SmtpReply = { code: 250, enhanced: '2.0.0', lines: ['Reset'] }

export const SMTP_BYE: SmtpReply = { code: 221, enhanced: '2.0.0', lines: ['Bye'], close: true }

export const SMTP_VRFY: SmtpReply = {
  code: 252,
  enhanced: '2.1.5',
  lines: ['Cannot verify the address. Send the message and it will be tried'],
}

export const SMTP_UNKNOWN: SmtpReply = {
  code: 502,
  enhanced: '5.5.1',
  lines: ['Command not implemented'],
}

export const SMTP_NO_STARTTLS: SmtpReply = {
  code: 502,
  enhanced: '5.5.1',
  lines: ['STARTTLS is not offered. Connect to the port with TLS, which speaks TLS from the first byte'],
}

export const SMTP_LINE_TOO_LONG: SmtpReply = {
  code: 500,
  enhanced: '5.5.2',
  lines: ['Line too long'],
  close: true,
}

export const SMTP_EHLO_FIRST: SmtpReply = { code: 503, enhanced: '5.5.1', lines: ['Say EHLO first'] }

export const SMTP_EHLO_SYNTAX: SmtpReply = {
  code: 501,
  enhanced: '5.5.4',
  lines: ['Give a host name: EHLO <name>'],
}

export const SMTP_AUTH_SYNTAX: SmtpReply = {
  code: 501,
  enhanced: '5.5.4',
  lines: ['Give a mechanism: AUTH PLAIN or AUTH LOGIN'],
}

export const SMTP_AUTH_MECHANISM: SmtpReply = {
  code: 504,
  enhanced: '5.5.4',
  lines: ['Use AUTH PLAIN or AUTH LOGIN'],
}

export const SMTP_AUTH_DONE: SmtpReply = { code: 503, enhanced: '5.5.1', lines: ['Already signed in'] }

export const SMTP_AUTH_IN_MAIL: SmtpReply = {
  code: 503,
  enhanced: '5.5.1',
  lines: ['Not during a message'],
}

export const SMTP_AUTH_ENCRYPT: SmtpReply = {
  code: 538,
  enhanced: '5.7.11',
  lines: ['Encryption required. Connect to the port with TLS to sign in'],
}

export const SMTP_AUTH_CANCELLED: SmtpReply = {
  code: 501,
  enhanced: '5.7.0',
  lines: ['Sign-in cancelled'],
}

export const SMTP_AUTH_BASE64: SmtpReply = {
  code: 501,
  enhanced: '5.5.2',
  lines: ['The answer is not Base64'],
}

export const SMTP_AUTH_OK: SmtpReply = { code: 235, enhanced: '2.7.0', lines: ['Signed in'] }

export const SMTP_AUTH_BAD: SmtpReply = {
  code: 535,
  enhanced: '5.7.8',
  lines: ['The password is not a valid API key'],
}

export const SMTP_AUTH_UNCHECKED: SmtpReply = {
  code: 454,
  enhanced: '4.7.0',
  lines: ['The key could not be checked. Try again later'],
}

export const SMTP_AUTH_TOO_MANY: SmtpReply = {
  code: 421,
  enhanced: '4.7.0',
  lines: ['Too many failed sign-ins. Closing the connection'],
  close: true,
}

export const SMTP_AUTH_NEEDED: SmtpReply = {
  code: 530,
  enhanced: '5.7.0',
  lines: ['Sign in first, with an API key as the password'],
}

export const SMTP_AUTH_PLAIN_CHALLENGE: SmtpReply = { code: 334, enhanced: '', lines: [''] }

export const SMTP_AUTH_USER_CHALLENGE: SmtpReply = {
  code: 334,
  enhanced: '',
  lines: ['VXNlcm5hbWU6'],
}

export const SMTP_AUTH_PASSWORD_CHALLENGE: SmtpReply = {
  code: 334,
  enhanced: '',
  lines: ['UGFzc3dvcmQ6'],
}

export const SMTP_MAIL_SYNTAX: SmtpReply = {
  code: 501,
  enhanced: '5.5.4',
  lines: ['Syntax: MAIL FROM:<address>'],
}

export const SMTP_MAIL_NESTED: SmtpReply = {
  code: 503,
  enhanced: '5.5.1',
  lines: ['A message is already open. Send RSET to start again'],
}

export const SMTP_SENDER_BAD: SmtpReply = {
  code: 501,
  enhanced: '5.1.7',
  lines: ['The sender address is not valid'],
}

export const SMTP_SENDER_OK: SmtpReply = { code: 250, enhanced: '2.1.0', lines: ['Sender OK'] }

export const SMTP_PARAMETER: SmtpReply = {
  code: 555,
  enhanced: '5.5.4',
  lines: ['That parameter is not supported'],
}

export const SMTP_RCPT_SYNTAX: SmtpReply = {
  code: 501,
  enhanced: '5.5.4',
  lines: ['Syntax: RCPT TO:<address>'],
}

export const SMTP_RCPT_FIRST: SmtpReply = {
  code: 503,
  enhanced: '5.5.1',
  lines: ['Give MAIL FROM first'],
}

export const SMTP_RECIPIENT_BAD: SmtpReply = {
  code: 501,
  enhanced: '5.1.3',
  lines: ['The recipient address is not valid'],
}

export const SMTP_RECIPIENT_OK: SmtpReply = { code: 250, enhanced: '2.1.5', lines: ['Recipient OK'] }

export const SMTP_DATA_FIRST: SmtpReply = {
  code: 503,
  enhanced: '5.5.1',
  lines: ['Give RCPT TO first'],
}

export const SMTP_DATA_SYNTAX: SmtpReply = { code: 501, enhanced: '5.5.4', lines: ['Syntax: DATA'] }

export const SMTP_DATA_GO: SmtpReply = {
  code: 354,
  enhanced: '',
  lines: ['End the message with a line that holds a single dot'],
}

export const SMTP_UNREADABLE: SmtpReply = {
  code: 554,
  enhanced: '5.6.0',
  lines: ['The message could not be read'],
}

export const SMTP_TOO_MANY_COMMANDS: SmtpReply = {
  code: 421,
  enhanced: '4.7.0',
  lines: ['Too many commands on one connection. Closing it'],
  close: true,
}

export const SMTP_IDLE: SmtpReply = {
  code: 421,
  enhanced: '4.4.2',
  lines: ['Idle for too long. Closing the connection'],
  close: true,
}

export const SMTP_STOPPING: SmtpReply = {
  code: 421,
  enhanced: '4.3.2',
  lines: ['The server is stopping. Try again later'],
  close: true,
}

export const SMTP_FAILED: SmtpReply = {
  code: 451,
  enhanced: '4.3.0',
  lines: ['Something went wrong on the server. Try again later'],
  close: true,
}

export const SMTP_BUSY: SmtpReply = {
  code: 421,
  enhanced: '4.7.0',
  lines: ['Too many connections. Try again later'],
  close: true,
}

export const smtpGreeting = (name: string): SmtpReply => ({
  code: 220,
  enhanced: '',
  lines: [`${name} ESMTP ready`],
})

export const smtpHello = (name: string, extensions: string[]): SmtpReply => ({
  code: 250,
  enhanced: '',
  lines: [name, ...extensions],
})

export const smtpTooLarge = (max: number): SmtpReply => ({
  code: 552,
  enhanced: '5.3.4',
  lines: [`The message is larger than ${max} bytes`],
})

export const smtpTooManyRecipients = (max: number): SmtpReply => ({
  code: 452,
  enhanced: '4.5.3',
  lines: [`Too many recipients: at most ${max} for one message`],
})

export const smtpLongLine = (max: number): SmtpReply => ({
  code: 500,
  enhanced: '5.5.2',
  lines: [`A line of the message is longer than ${max} bytes with its line break`],
})

export const smtpAcceptedLine = (id: string, status: string, mode: string): string =>
  `${id} (${status}, ${mode})`

export const smtpAcceptedOne = (line: string): string => `Accepted as ${line}`

export const smtpAcceptedMany = (count: number): string =>
  `Accepted as ${count} emails, one for each recipient`

export const smtpSentBefore = (sent: number, of: number): string =>
  `${sent} of ${of} emails were accepted before this one failed`

export const smtpRequestOf = (message: string, requestId: string): string =>
  requestId ? `${message} (request ${requestId})` : message

export const smtpAttachmentName = (index: number): string => `attachment-${index}`
