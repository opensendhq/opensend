import { SiteTransactionalSubject } from '@/components/site/pages/site-transactional-subject'
import { BLOG_LINKS } from '@/constants/blog-links'
import { DASHBOARD_EMAIL_LOOKS, DASHBOARD_EMAIL_TONES } from '@/constants/dashboard-live'
import { DESIGN_SYSTEM_EMAIL_COLUMNS } from '@/constants/design-system-data'
import { HOMEPAGE_SITE_LINKS } from '@/constants/homepage-features'
import { SITE_MS_PER_HOUR } from '@/constants/site'
import { homepageCount } from '@/lib/homepage-pricing'
import type { DesignSystemEmailRow } from '@/types/interfaces/design-system'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import type {
  SiteTransactionalEvent,
  SiteTransactionalMail,
  SiteTransactionalStepIds,
} from '@/types/interfaces/site-transactional'
import {
  ArrowsClockwise,
  ChatCircleText,
  Gift,
  Globe,
  Layout,
  ListMagnifyingGlass,
  MagnifyingGlass,
  PaperPlaneTilt,
  PencilLine,
  Prohibit,
  Receipt,
  UserCheck,
  UserCircle,
  Warning,
  WebhooksLogo,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_IDEMPOTENCY_TTL_MS } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_PLANS } from '@repo/api/constants/dashboard-plans'
import {
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_REFUSALS,
} from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

export const SITE_TRANSACTIONAL_EMAIL_API_PATH: string = feature('email-api')

export const SITE_TRANSACTIONAL_AUTOMATIONS_PATH: string = feature('automations')

export const SITE_TRANSACTIONAL_POST_PATH: string = BLOG_LINKS.postTwoKinds ?? APP_PATHS.BLOG

export const SITE_TRANSACTIONAL_RECEIPT_FILE: string = 'receipt.ts'

export const SITE_TRANSACTIONAL_TRIAL_FILE: string = 'trial-ending.ts'

export const SITE_TRANSACTIONAL_SENDERS_URL: string = 'https://support.google.com/mail/answer/81126'

export const SITE_TRANSACTIONAL_FAQ_URL: string = 'https://support.google.com/mail/answer/14229414'

export const SITE_TRANSACTIONAL_READ_ON: string = '22 December 2026'

export const SITE_TRANSACTIONAL_LIVE_MS: number = 2400

export const SITE_TRANSACTIONAL_LIVE_ROWS: number = 5

export const SITE_TRANSACTIONAL_TABLE_CLASS: string = 'bg-background pb-14 lg:pb-20'

export const SITE_TRANSACTIONAL_FOUND_ADDRESS: string = 'grace@example.org'

export const SITE_TRANSACTIONAL_MAILS: SiteTransactionalMail[] = [
  {
    id: 'code',
    to: 'ada@example.com',
    subject: () => m['site.transactional.mailCode'](),
    end: DASHBOARD_EMAIL_STATUSES.CLICKED,
  },
  {
    id: 'receipt',
    to: 'katherine@example.org',
    subject: () => m['site.transactional.mailReceipt'](),
    end: DASHBOARD_EMAIL_STATUSES.OPENED,
  },
  {
    id: 'invite',
    to: 'linus@example.org',
    subject: () => m['site.transactional.mailInvite'](),
    end: DASHBOARD_EMAIL_STATUSES.DELIVERED,
  },
  {
    id: 'shipped',
    to: 'margaret@example.net',
    subject: () => m['site.transactional.mailShipped'](),
    end: DASHBOARD_EMAIL_STATUSES.OPENED,
  },
  {
    id: 'failed',
    to: 'old-address@example.net',
    subject: () => m['site.transactional.mailFailed'](),
    end: DASHBOARD_EMAIL_STATUSES.BOUNCED,
  },
  {
    id: 'reset',
    to: 'alan@example.com',
    subject: () => m['site.transactional.mailReset'](),
    end: DASHBOARD_EMAIL_STATUSES.CLICKED,
  },
  {
    id: 'trial',
    to: 'barbara@example.net',
    subject: () => m['site.transactional.mailTrial'](),
    end: DASHBOARD_EMAIL_STATUSES.DELIVERED,
  },
  {
    id: 'alert',
    to: 'dennis@example.com',
    subject: () => m['site.transactional.mailAlert'](),
    end: DASHBOARD_EMAIL_STATUSES.OPENED,
  },
]

const FOUND_MAILS: SiteTransactionalMail[] = [
  {
    id: 'found-receipt',
    to: SITE_TRANSACTIONAL_FOUND_ADDRESS,
    subject: () => m['site.transactional.mailReceipt'](),
    end: DASHBOARD_EMAIL_STATUSES.BOUNCED,
  },
  {
    id: 'found-code',
    to: SITE_TRANSACTIONAL_FOUND_ADDRESS,
    subject: () => m['site.transactional.mailCode'](),
    end: DASHBOARD_EMAIL_STATUSES.CLICKED,
  },
  {
    id: 'found-shipped',
    to: SITE_TRANSACTIONAL_FOUND_ADDRESS,
    subject: () => m['site.transactional.mailShipped'](),
    end: DASHBOARD_EMAIL_STATUSES.OPENED,
  },
  {
    id: 'found-alert',
    to: SITE_TRANSACTIONAL_FOUND_ADDRESS,
    subject: () => m['site.transactional.mailAlert'](),
    end: DASHBOARD_EMAIL_STATUSES.DELIVERED,
  },
]

const FOUND_TIMES = (): string[] => [
  m['homepage.console.sentMinutes']({ count: 14 }),
  m['homepage.console.sentHours']({ count: 3 }),
  m['homepage.console.sentYesterday'](),
  m['homepage.console.sentYesterday'](),
]

const rowOf = (
  mail: SiteTransactionalMail,
  status: SiteTransactionalMail['end'],
  sent: string,
): DesignSystemEmailRow => {
  const look = DASHBOARD_EMAIL_LOOKS()[status]
  return {
    id: mail.id,
    to: mail.to,
    subject: mail.subject(),
    status: look.badge,
    statusLabel: look.label,
    sent,
  }
}

export const siteTransactionalLive = (turn: number): DesignSystemEmailRow[] => {
  const count = SITE_TRANSACTIONAL_MAILS.length
  return Array.from({ length: SITE_TRANSACTIONAL_LIVE_ROWS }, (_, place) => {
    const mail = SITE_TRANSACTIONAL_MAILS[(turn - place + count) % count]
    if (!mail) return []
    if (place === 0) return [rowOf(mail, DASHBOARD_EMAIL_STATUSES.SENT, '')]
    const landed = mail.end === DASHBOARD_EMAIL_STATUSES.BOUNCED
    const settled = place === 1 && !landed ? DASHBOARD_EMAIL_STATUSES.DELIVERED : mail.end
    return [rowOf(mail, settled, '')]
  }).flat()
}

export const siteTransactionalFound = (): DesignSystemEmailRow[] => {
  const times = FOUND_TIMES()
  return FOUND_MAILS.map((mail, place) => rowOf(mail, mail.end, times[place] ?? ''))
}

const subjectColumn = (): DataColumn<DesignSystemEmailRow> => ({
  id: 'subject',
  header: m['dashboard.designSystemData.designSystemEmailColumns.subject.header'](),
  kind: DATA_CELL_KINDS.PRIMARY,
  cell: (row) => row.subject,
})

const sharedColumns = (ids: string[]): DataColumn<DesignSystemEmailRow>[] =>
  ids.flatMap((id) => DESIGN_SYSTEM_EMAIL_COLUMNS().filter((column) => column.id === id))

export const SITE_TRANSACTIONAL_LIVE_COLUMNS = (): DataColumn<DesignSystemEmailRow>[] => [
  {
    ...subjectColumn(),
    width: 'w-full',
    cell: (row) => <SiteTransactionalSubject subject={row.subject} to={row.to} />,
  },
  ...sharedColumns(['status']),
]

export const SITE_TRANSACTIONAL_FOUND_COLUMNS = (): DataColumn<DesignSystemEmailRow>[] => [
  subjectColumn(),
  ...sharedColumns(['status', 'sent']),
]

const REASON_STEPS: SiteTransactionalEvent[] = [
  { status: DASHBOARD_EMAIL_STATUSES.QUEUED, time: '09:30:00' },
  { status: DASHBOARD_EMAIL_STATUSES.SENT, time: '09:30:01' },
  {
    status: DASHBOARD_EMAIL_STATUSES.BOUNCED,
    time: '09:30:04',
    detail: () => m['site.transactional.reasonFull'](),
  },
]

export const siteTransactionalReason = (): TimelineItem[] =>
  REASON_STEPS.map(({ status, time, detail }) => ({
    id: status,
    title: DASHBOARD_EMAIL_LOOKS()[status].label,
    description: detail?.(),
    time,
    tone: DASHBOARD_EMAIL_TONES[status],
  }))

export const SITE_TRANSACTIONAL_FACTS: HomepageFact[] = [
  {
    id: 'free',
    icon: Gift,
    title: () =>
      m['site.transactional.factFreeTitle']({
        count: homepageCount(
          DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE].limits[DASHBOARD_LIMIT_IDS.TRANSACTIONAL] ?? 0,
        ),
      }),
    line: () => m['site.transactional.factFreeLine'](),
  },
  {
    id: 'start',
    icon: Layout,
    title: () => m['site.transactional.factStartTitle'](),
    line: () => m['site.transactional.factStartLine'](),
  },
  {
    id: 'once',
    icon: ArrowsClockwise,
    title: () => m['site.transactional.factOnceTitle'](),
    line: () =>
      m['site.transactional.factOnceLine']({
        hours: DASHBOARD_IDEMPOTENCY_TTL_MS / SITE_MS_PER_HOUR,
      }),
  },
  {
    id: 'answer',
    icon: ChatCircleText,
    title: () => m['site.transactional.factAnswerTitle'](),
    line: () => m['site.transactional.factAnswerLine'](),
  },
]

export const SITE_TRANSACTIONAL_SEND_FACTS: HomepageFact[] = [
  {
    id: 'words',
    icon: PencilLine,
    title: () => m['site.transactional.wordsTitle'](),
    line: () => m['site.transactional.wordsLine'](),
  },
  {
    id: 'missing',
    icon: Warning,
    title: () => m['site.transactional.missingTitle'](),
    line: () => m['site.transactional.missingLine'](),
  },
  {
    id: 'twice',
    icon: Receipt,
    title: () => m['site.transactional.twiceTitle'](),
    line: () => m['site.transactional.twiceLine'](),
  },
  {
    id: 'reach',
    icon: UserCheck,
    title: () => m['site.transactional.reachTitle'](),
    line: () => m['site.transactional.reachLine'](),
  },
]

export const SITE_TRANSACTIONAL_STEP_IDS: SiteTransactionalStepIds = {
  FIND: 'find',
  REASON: 'reason',
  ASKED: 'asked',
  STOPPED: 'stopped',
}

export const SITE_TRANSACTIONAL_STEPS: SiteStep[] = [
  {
    id: SITE_TRANSACTIONAL_STEP_IDS.FIND,
    icon: MagnifyingGlass,
    title: () => m['site.transactional.stepFindTitle'](),
    line: () => m['site.transactional.stepFindLine'](),
  },
  {
    id: SITE_TRANSACTIONAL_STEP_IDS.REASON,
    icon: ChatCircleText,
    title: () => m['site.transactional.stepReasonTitle'](),
    line: () => m['site.transactional.stepReasonLine'](),
  },
  {
    id: SITE_TRANSACTIONAL_STEP_IDS.ASKED,
    icon: ListMagnifyingGlass,
    title: () => m['site.transactional.stepAskedTitle'](),
    line: () => m['site.transactional.stepAskedLine'](),
  },
  {
    id: SITE_TRANSACTIONAL_STEP_IDS.STOPPED,
    icon: Prohibit,
    title: () => m['site.transactional.stepStoppedTitle'](),
    line: () => m['site.transactional.stepStoppedLine'](),
  },
]

export const siteTransactionalKindsHead = (): string[] => [
  '',
  m['homepage.menu.transactional'](),
  m['homepage.menu.marketing'](),
]

export const siteTransactionalKindsRows = (): string[][] => [
  [
    m['site.transactional.rowStart'](),
    m['site.transactional.rowStartOne'](),
    m['site.transactional.rowStartMany'](),
  ],
  [
    m['site.transactional.rowReach'](),
    m['site.transactional.rowReachOne'](),
    m['site.transactional.rowReachMany'](),
  ],
  [
    m['site.transactional.rowLeave'](),
    m['site.transactional.rowLeaveOne'](),
    m['site.transactional.rowLeaveMany'](),
  ],
  [
    m['site.transactional.rowSend'](),
    m['site.transactional.rowSendOne'](),
    m['site.transactional.rowSendMany'](),
  ],
]

export const SITE_TRANSACTIONAL_APART_FACTS: HomepageFact[] = [
  {
    id: 'offers',
    icon: Receipt,
    title: () => m['site.transactional.offersTitle'](),
    line: () => m['site.transactional.offersLine'](),
  },
  {
    id: 'sender',
    icon: PaperPlaneTilt,
    title: () => m['site.transactional.senderTitle'](),
    line: () => m['site.transactional.senderLine'](),
  },
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.transactional.domainTitle'](),
    line: () => m['site.transactional.domainLine'](),
  },
  {
    id: 'reader',
    icon: UserCircle,
    title: () => m['site.transactional.readerTitle'](),
    line: () => m['site.transactional.readerLine'](),
  },
]

export const SITE_TRANSACTIONAL_SIGNPOST_ICONS: Record<string, Icon> = {
  'email-api': PaperPlaneTilt,
  templates: Layout,
  webhooks: WebhooksLogo,
  domains: Globe,
  suppressions: Prohibit,
  logs: ListMagnifyingGlass,
}

export const SITE_TRANSACTIONAL_SIGNPOSTS: SiteSignpost[] = Object.entries(
  SITE_TRANSACTIONAL_SIGNPOST_ICONS,
).flatMap(([id, icon]) =>
  HOMEPAGE_SITE_LINKS.filter((link) => link.id === id)
    .slice(0, 1)
    .map((link) => ({
      ...link,
      icon,
      label: () => m['homepage.menu.features'](),
      action: () => m['site.marketing.moreAction'](),
    })),
)

export const siteTransactionalQuestions = (): FaqEntry[] => [
  { q: m['site.transactional.whatQ'](), a: m['site.transactional.whatA']() },
  { q: m['site.transactional.leaveQ'](), a: m['site.transactional.leaveA']() },
  { q: m['site.transactional.leftQ'](), a: m['site.transactional.leftA']() },
  { q: m['site.transactional.fastQ'](), a: m['site.transactional.fastA']() },
  {
    q: m['site.transactional.limitQ'](),
    a: m['site.transactional.limitA']({ code: DASHBOARD_REFUSALS.EMAIL_LIMIT }),
  },
  { q: m['site.transactional.wordsQ'](), a: m['site.transactional.wordsA']() },
  { q: m['site.transactional.authQ'](), a: m['site.transactional.authA']() },
]
