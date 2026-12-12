import { DASHBOARD_RECEIVED_FILE_COLUMNS } from '@/constants/dashboard-received-files'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type { DashboardReceivedFile } from '@/types/interfaces/dashboard'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteInboundMail, SiteInboundSteps } from '@/types/interfaces/site-inbound'
import {
  At,
  BookOpenText,
  Globe,
  Key,
  Paperclip,
  Robot,
  ShieldCheck,
  Sparkle,
  TextAa,
  TrayArrowDown,
  TreeStructure,
  Warning,
  WebhooksLogo,
} from '@phosphor-icons/react'
import {
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
  DASHBOARD_INBOUND_FILE_STATES,
  DASHBOARD_INBOUND_SAMPLE_FILE_ID,
} from '@repo/api/constants/dashboard-inbound'
import {
  DASHBOARD_INBOUND_BODY_MAX,
  DASHBOARD_INBOUND_FILES_MAX,
} from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { formatBytes } from '@repo/ui/lib/files'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const SITE_INBOUND_STEP_IDS: SiteInboundSteps = {
  DOMAIN: 'domain',
  EVENT: 'event',
  READ: 'read',
}

export const SITE_INBOUND_ROW_MS: number = 2600

export const SITE_INBOUND_BODY_SIZE: string = formatBytes(DASHBOARD_INBOUND_BODY_MAX)

export const SITE_INBOUND_PAYLOAD: string =
  DOCS_INDEX.events.find((event) => event.type === DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED)
    ?.payload ?? ''

export const SITE_INBOUND_MAILS: SiteInboundMail[] = [
  {
    id: 'in_08',
    from: 'grace@customer.example',
    to: 'support@mail.example.com',
    subject: 'A question about my invoice',
  },
  {
    id: 'in_07',
    from: 'linus@example.org',
    to: 'hello@mail.example.com',
    subject: 'Re: Your receipt for November',
  },
  {
    id: 'in_06',
    from: 'margaret@example.net',
    to: 'billing@mail.example.com',
    subject: 'Can I change my billing address?',
  },
  {
    id: 'in_05',
    from: 'alan@example.com',
    to: 'support@mail.example.com',
    subject: 'The reset link has expired',
  },
  {
    id: 'in_04',
    from: 'katherine@example.org',
    to: 'hello@mail.example.com',
    subject: 'Re: Welcome aboard',
  },
  {
    id: 'in_03',
    from: 'dennis@example.com',
    to: 'jobs@mail.example.com',
    subject: 'Application: support engineer',
  },
  {
    id: 'in_02',
    from: 'ada@example.com',
    to: 'support@mail.example.com',
    subject: 'Two charges on one order',
  },
  {
    id: 'in_01',
    from: 'barbara@example.net',
    to: 'billing@mail.example.com',
    subject: 'Invoice for October',
  },
]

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

export const SITE_INBOUND_EMAIL_PARTIES = (): PropertyListItem[] => [
  { id: 'from', label: m['site.inbound.fieldFrom'](), value: SITE_INBOUND_EMAIL_SENDER },
  { id: 'to', label: m['site.inbound.fieldTo'](), value: SITE_INBOUND_EMAIL_TO },
]

export const SITE_INBOUND_EMAIL_FACTS = (): PropertyListItem[] => [
  { id: 'id', label: m['site.inbound.fieldId'](), value: SITE_INBOUND_EMAIL_ID, mono: true },
  {
    id: 'received',
    label: m['site.inbound.fieldReceived'](),
    value: SITE_INBOUND_EMAIL_RECEIVED,
  },
  { id: 'domain', label: m['site.inbound.fieldDomain'](), value: SITE_INBOUND_EMAIL_DOMAIN },
]

export const SITE_INBOUND_FILE_COLUMNS = (): DataColumn<DashboardReceivedFile>[] =>
  DASHBOARD_RECEIVED_FILE_COLUMNS().filter((column) => !column.hideBelow)

export const SITE_INBOUND_EMAIL_FILES: DashboardReceivedFile[] = [
  {
    id: DASHBOARD_INBOUND_SAMPLE_FILE_ID,
    name: SITE_INBOUND_EMAIL_FILE,
    type: SITE_INBOUND_EMAIL_FILE_TYPE,
    size: formatBytes(SITE_INBOUND_EMAIL_FILE_BYTES),
    state: DASHBOARD_INBOUND_FILE_STATES.STORED,
    reason: null,
  },
]

export const SITE_INBOUND_LIMITS: HomepageFact[] = [
  {
    id: 'any',
    icon: At,
    title: () => m['site.inbound.anyTitle'](),
    line: () => m['site.inbound.anyLine'](),
  },
  {
    id: 'body',
    icon: TextAa,
    title: () => m['site.inbound.bodyLimitTitle']({ size: SITE_INBOUND_BODY_SIZE }),
    line: () => m['site.inbound.bodyLimitLine'](),
  },
  {
    id: 'files',
    icon: Paperclip,
    title: () => m['site.inbound.filesLimitTitle']({ count: DASHBOARD_INBOUND_FILES_MAX }),
    line: () => m['site.inbound.filesLimitLine']({ size: DASHBOARD_INBOUND_FILE_MAX_MEGABYTES }),
  },
  {
    id: 'never',
    icon: TrayArrowDown,
    title: () => m['site.inbound.neverTitle'](),
    line: () => m['site.inbound.neverLine'](),
  },
]

export const SITE_INBOUND_STEPS: SiteStep[] = [
  {
    id: SITE_INBOUND_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.inbound.stepDomainTitle'](),
    line: () => m['site.inbound.stepDomainLine'](),
  },
  {
    id: SITE_INBOUND_STEP_IDS.EVENT,
    icon: WebhooksLogo,
    title: () => m['site.inbound.stepEventTitle'](),
    line: () =>
      m['site.inbound.stepEventLine']({ event: DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED }),
  },
  {
    id: SITE_INBOUND_STEP_IDS.READ,
    icon: BookOpenText,
    title: () => m['site.inbound.stepReadTitle'](),
    line: () => m['site.inbound.stepReadLine'](),
  },
]

export const SITE_INBOUND_KEPT: HomepageFact[] = [
  {
    id: 'text',
    icon: TextAa,
    title: () => m['site.inbound.textTitle'](),
    line: () => m['site.inbound.textLine']({ size: SITE_INBOUND_BODY_SIZE }),
  },
  {
    id: 'files',
    icon: Paperclip,
    title: () => m['site.inbound.filesTitle'](),
    line: () => m['site.inbound.filesLine'](),
  },
  {
    id: 'spam',
    icon: Warning,
    title: () => m['site.inbound.spamTitle'](),
    line: () => m['site.inbound.spamLine'](),
  },
  {
    id: 'frame',
    icon: ShieldCheck,
    title: () => m['site.inbound.frameTitle'](),
    line: () => m['site.inbound.frameLine'](),
  },
]

export const SITE_INBOUND_CODE_FACTS: HomepageFact[] = [
  {
    id: 'tools',
    icon: Robot,
    title: () => m['site.inbound.toolsTitle'](),
    line: () => m['site.inbound.toolsLine'](),
  },
  {
    id: 'automation',
    icon: TreeStructure,
    title: () => m['site.inbound.automationTitle'](),
    line: () => m['site.inbound.automationLine'](),
  },
  {
    id: 'assistant',
    icon: Sparkle,
    title: () => m['site.inbound.assistantTitle'](),
    line: () => m['site.inbound.assistantLine'](),
  },
  {
    id: 'scope',
    icon: Key,
    title: () => m['site.inbound.scopeTitle'](),
    line: () => m['site.inbound.scopeLine'](),
  },
]

export const SITE_INBOUND_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.inbound.addressQ'](), a: m['site.inbound.addressA']() },
  {
    q: m['site.inbound.keptQ'](),
    a: m['site.inbound.keptA']({ size: SITE_INBOUND_BODY_SIZE }),
  },
  {
    q: m['site.inbound.filesQ'](),
    a: m['site.inbound.filesA']({
      count: DASHBOARD_INBOUND_FILES_MAX,
      size: DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
    }),
  },
  {
    q: m['site.inbound.toldQ'](),
    a: m['site.inbound.toldA']({ event: DASHBOARD_WEBHOOK_EVENTS.EMAIL_RECEIVED }),
  },
  { q: m['site.inbound.planQ'](), a: m['site.inbound.planA']() },
  { q: m['site.inbound.agentQ'](), a: m['site.inbound.agentA']() },
]
