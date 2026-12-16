import type { DashboardSmtpHost } from '@repo/api/types/interfaces/dashboard-host'
import type { SmtpRelay } from '#server/types/interfaces/smtp'

export interface SmtpTestCertificate {
  certFile: string
  keyFile: string
  cert: string
}

export interface SmtpTestTalk {
  send: (text: string) => void
  reply: () => Promise<string>
  closed: Promise<void>
  end: () => void
}

export interface SmtpTestCall {
  method: string
  path: string
  query: string
  authorization: string | null
  userAgent: string | null
  body: SmtpTestBody | null
}

export interface SmtpTestBody {
  from?: string
  to?: string[]
  cc?: string[]
  bcc?: string[]
  replyTo?: string
  subject?: string
  html?: string
  text?: string
  headers?: Record<string, string>
  attachments?: SmtpTestAttachment[]
  topicId?: string
  idempotencyKey?: string
}

export interface SmtpTestAttachment {
  filename: string
  content: string
  contentType?: string
}

export interface SmtpTestStandIn {
  url: string
  calls: SmtpTestCall[]
  stop: () => Promise<void>
}

export interface SmtpTestRelay {
  relay: SmtpRelay
  api: SmtpTestStandIn
}

export interface SmtpTestEmail {
  id: string
  from: string
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  html: string | null
  text: string | null
  mode: string
  headers: Record<string, string>
  attachments: SmtpTestEmailFile[]
}

export interface SmtpTestEmailFile {
  filename: string
  contentType: string | null
  size: number | null
  contentId?: string | null
}

export interface SmtpTestEmailList {
  data: SmtpTestEmail[]
}

export interface SmtpTestKeys {
  test: string
  live: string
}

export interface SmtpTestToken {
  token: string
}

export interface SmtpTestFailure {
  responseCode?: number
  response?: string
}

export interface SmtpTestRefusal {
  status: number
  code: string
  reply: string
}

export interface SmtpTestInspected {
  smtp: DashboardSmtpHost | null
}
