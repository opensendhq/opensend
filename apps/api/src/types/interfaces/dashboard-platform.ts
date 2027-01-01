import type {
  DashboardDomainPort,
  DashboardPlatformLinkRow,
  DashboardPorts,
  DashboardSendTracking,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardMailHeaders } from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardSendAhead } from '#api/types/interfaces/dashboard-trips'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import type {
  DashboardPlatformClient,
  DashboardPlatformFetch,
} from '#api/types/types/dashboard-platform'

export interface DashboardPlatformEvents {
  EMAIL_SENT: 'email.sent'
  EMAIL_DELIVERED: 'email.delivered'
  EMAIL_DELIVERY_DELAYED: 'email.delivery_delayed'
  EMAIL_BOUNCED: 'email.bounced'
  EMAIL_COMPLAINED: 'email.complained'
  EMAIL_FAILED: 'email.failed'
  EMAIL_SUPPRESSED: 'email.suppressed'
  EMAIL_OPENED: 'email.opened'
  EMAIL_CLICKED: 'email.clicked'
  DOMAIN_VERIFIED: 'domain.verified'
  DOMAIN_SENDING_CHANGED: 'domain.sending_changed'
  EMAIL_ROUTED: 'email.routed'
  SUPPRESSION_ADDED: 'suppression.added'
}

export interface DashboardEventOnce {
  store: DashboardStore
  workspaceId: string
  id: string
  type: string
  now: () => number
}

export interface DashboardPlatformSuppressionData {
  email?: string
  reason?: string
  detail?: string | null
  addedAt?: string
}

export interface DashboardPlatformSender {
  platform: DashboardPlatform
  api: DashboardPlatformClient
  apiKey: string
  tracking: DashboardSendTracking
}

export interface DashboardPlatform {
  client: () => Promise<DashboardPlatformClient>
  batchClient: () => Promise<DashboardPlatformClient>
  linkOf: (workspaceId: string) => Promise<DashboardPlatformLinkRow | null>
  keyFor: (workspaceId: string, ahead?: DashboardSendAhead['link']) => Promise<string>
  hookOf: (workspaceId: string) => Promise<DashboardPlatformHook | null>
  release: (workspaceId: string) => Promise<void>
}

export interface DashboardPlatformHook {
  id: string
  secret: string
}

export interface DashboardPlatformUnhooked {
  link: DashboardPlatformLinkRow
  refusal: string
}

export interface DashboardPlatformOptions {
  fetcher?: DashboardPlatformFetch
  maxRetries?: number
}

export interface DashboardPlatformPorts {
  link: DashboardPorts['link']
  deliver: DashboardPorts['deliver']
  scheduling: DashboardPorts['scheduling']
  suppressions: DashboardPorts['suppressions']
  statistics: DashboardPorts['statistics']
  deliverMany: DashboardPorts['deliverMany']
  mail: ((mail: DashboardSystemMail) => Promise<DashboardTransportResult>) | null
  domains: DashboardDomainPort | null
  dns: DashboardPorts['dns']
  domainRegions: DashboardPorts['domainRegions']
  addresses: DashboardPorts['addresses']
  bulkRefusal: DashboardPorts['bulkRefusal']
  messageIdOf: DashboardPorts['messageIdOf']
  headersTaken: DashboardPorts['headersTaken']
  untracked: DashboardPorts['untracked']
  tracksHere: DashboardPorts['tracksHere']
  writesText: DashboardPorts['writesText']
  sendsOnly: DashboardPorts['sendsOnly']
  release: DashboardPorts['release']
  room: DashboardPorts['room']
  heldSchedule: DashboardPorts['heldSchedule']
}

export interface DashboardPlatformArrival {
  id: string
  workspaceId: string
  to: string
  domain: string
  providerId: string
  forwarded: boolean
}

export interface DashboardPlatformDelivery {
  workspaceId: string
  payload: string
  headers: Headers
}

export interface DashboardPlatformDeps {
  store: DashboardStore
  ports: DashboardPorts
  platform: DashboardPlatform | null
}

export interface DashboardPlatformEmailData {
  emailId?: string | null
  recipients?: string[]
  diagnostic?: string | null
  error?: string
  reason?: string
  smtpResponse?: string | null
  messageId?: string | null
  url?: string
  first?: boolean
  tags?: Record<string, string>
}

export interface DashboardPlatformDomainData {
  domainId?: string | null
}

export interface DashboardPlatformRoutedFile {
  filename?: string
  mimeType?: string
  size?: number
  url?: string
  expiresAt?: string
  content?: string | DashboardBytes
  contentId?: string | null
  inline?: boolean
}

export interface DashboardPlatformRoutedRaw {
  url?: string
  size?: number
  expiresAt?: string
}

export interface DashboardPlatformVerdictValues {
  PASS: 'pass'
  FAIL: 'fail'
}

export interface DashboardPlatformVerdicts {
  spf?: string | null
  dkim?: string | null
  dmarc?: string | null
  spam?: string | null
  virus?: string | null
  arc?: string | null
}

export interface DashboardPlatformRoutedData {
  routedMessageId?: string
  messageId?: string
  from?: string
  fromName?: string | null
  envelopeFrom?: string | null
  subject?: string
  to?: string
  recipient?: string
  receivedAt?: string
  size?: number
  spam?: boolean
  verdicts?: DashboardPlatformVerdicts | null
  content?: {
    text?: string | null
    html?: string | null
    truncated?: boolean
    attachments?: DashboardPlatformRoutedFile[]
  }
  raw?: DashboardPlatformRoutedRaw
  headers?: DashboardMailHeaders
}

export interface DashboardPlatformFailure {
  status: number | null
  code: string
  message: string
}
