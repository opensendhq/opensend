import type { Socket, TCPSocketListener } from 'bun'
import type { ServerLog } from '#server/types/interfaces/server'
import type { SmtpApi, SmtpPhase } from '#server/types/types/smtp'

export interface SmtpEnvNames {
  PORT: 'SERVER_SMTP_PORT'
  HOST: 'SERVER_SMTP_HOST'
  CERT: 'SERVER_SMTP_CERT'
  KEY: 'SERVER_SMTP_KEY'
  PLAIN_PORT: 'SERVER_SMTP_PLAIN_PORT'
  PLAIN_HOST: 'SERVER_SMTP_PLAIN_HOST'
  API_URL: 'SERVER_SMTP_API_URL'
}

export interface SmtpPhases {
  COMMAND: 'command'
  AUTH_PLAIN: 'auth_plain'
  AUTH_USER: 'auth_user'
  AUTH_PASSWORD: 'auth_password'
  DATA: 'data'
  BUSY: 'busy'
  CLOSED: 'closed'
}

export interface SmtpVerbs {
  EHLO: 'EHLO'
  HELO: 'HELO'
  AUTH: 'AUTH'
  MAIL: 'MAIL'
  RCPT: 'RCPT'
  DATA: 'DATA'
  RSET: 'RSET'
  NOOP: 'NOOP'
  QUIT: 'QUIT'
  VRFY: 'VRFY'
  STARTTLS: 'STARTTLS'
}

export interface SmtpMechanisms {
  PLAIN: 'PLAIN'
  LOGIN: 'LOGIN'
}

export interface SmtpKeyChecks {
  GOOD: 'good'
  BAD: 'bad'
  UNKNOWN: 'unknown'
}

export interface SmtpBodyTypes {
  BIT7: '7BIT'
  BIT8MIME: '8BITMIME'
}

export interface SmtpListen {
  host: string
  port: number
}

export interface SmtpSettings {
  tls: SmtpListen | null
  plain: SmtpListen | null
  certFile: string
  keyFile: string
  trustedProxies: string[]
}

export interface SmtpSettingsResult {
  settings: SmtpSettings | null
  problems: string[]
}

export interface SmtpRelaySettings {
  smtp: SmtpSettings
  apiUrl: string
}

export interface SmtpRelaySettingsResult {
  settings: SmtpRelaySettings | null
  problems: string[]
}

export interface SmtpProblems {
  needsCertificate: (port: string, cert: string, key: string) => string
  unreadable: (cert: string, key: string, reason: string) => string
  samePorts: (port: string, plainPort: string) => string
  noPort: (port: string, plainPort: string) => string
  notApiUrl: (variable: string, value: string) => string
  notBound: (variable: string, port: number, reason: string) => string
}

export interface SmtpLimits {
  lineBytes: number
  messageBytes: number
  recipients: number
  commands: number
  authFailures: number
  idleMs: number
  connections: number
  deliveries: number
}

export interface SmtpRelayOptions {
  name: string
  api: SmtpApi
  log: ServerLog
  limits?: SmtpLimits
  peerOf?: (socket: Socket<SmtpConnection>) => string
}

export interface SmtpRelay {
  readonly port: number | null
  readonly plainPort: number | null
  recheck: () => boolean
  stop: () => Promise<void>
}

export interface SmtpListeners {
  tls: TCPSocketListener<SmtpConnection> | null
  plain: TCPSocketListener<SmtpConnection> | null
}

export interface SmtpCertificate {
  cert: string
  key: string
}

export interface SmtpConnection {
  secure: boolean
  peer: string
  clearAuth: boolean
  counted: boolean
  refused: boolean
  welcomed: boolean
  input: Buffer
  outbox: Buffer
  ending: boolean
  phase: SmtpPhase
  greeted: boolean
  key: string | null
  failures: number
  commands: number
  sender: string | null
  recipients: string[]
  content: Buffer
  used: number
  size: number
  tooLarge: boolean
  lineTooLong: boolean
  continued: boolean
  pumping: boolean
  idle: ReturnType<typeof setTimeout> | null
}

export interface SmtpReply {
  code: number
  enhanced: string
  lines: string[]
  close?: boolean
}

export interface SmtpEnvelope {
  sender: string
  recipients: string[]
}

export interface SmtpEmailInput {
  from?: string
  to: string[]
  cc?: string[]
  bcc?: string[]
  replyTo?: string
  subject?: string
  html?: string
  text?: string
  headers?: Record<string, string>
  attachments?: SmtpAttachmentInput[]
  topicId?: string
  idempotencyKey?: string
}

export interface SmtpAttachmentInput {
  filename: string
  content: string
  contentType?: string
  contentId?: string
}

export interface SmtpLetter {
  input: SmtpEmailInput
  recipient: string | null
}

export interface SmtpSent {
  id: string
  status: string
  mode: string
}

export interface SmtpAnswer {
  ok: boolean
  status: number
  sent: SmtpSent | null
  code: string
  message: string
  requestId: string
}

export interface SmtpStatus {
  code: number
  enhanced: string
}

export interface SmtpErrorBody {
  error?: SmtpErrorDetail
}

export interface SmtpErrorDetail {
  code?: string
  message?: string
  requestId?: string
}

export interface SmtpSentBody {
  id?: string
  status?: string
  mode?: string
}
