import { DOCS_GUIDE_PAGES } from '@/constants/docs-guide-heads'
import {
  HOMEPAGE_SEND_ADDRESS,
  HOMEPAGE_SEND_RECIPIENT,
  HOMEPAGE_SEND_SENDER,
  HOMEPAGE_SEND_SUBJECT,
} from '@/constants/homepage'
import { HOMEPAGE_DOOR_STEPS } from '@/constants/homepage-send'
import { SITE_MS_PER_DAY, SITE_MS_PER_HOUR } from '@/constants/site'
import { homepagePlanQuestions } from '@/lib/homepage-pricing'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteEmailApiSteps } from '@/types/interfaces/site-email-api'
import {
  ArrowsClockwise,
  CalendarBlank,
  CheckCircle,
  ClockCountdown,
  Layout,
  Paperclip,
  Prohibit,
  Stack,
  UsersThree,
  Warning,
} from '@phosphor-icons/react'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_ATTACHMENTS_MAX_BYTES,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_IDEMPOTENCY_TTL_MS,
  DASHBOARD_SCHEDULE_MAX_MS,
} from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
} from '@repo/api/constants/dashboard-key-requests'
import { m } from '@repo/messages/paraglide/messages'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { formatBytes } from '@repo/ui/lib/files'
import type { PropertyListItem, TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_EMAIL_API_STEP_IDS: SiteEmailApiSteps = {
  BATCH: 'batch',
  LATER: 'later',
  FILES: 'files',
  TEMPLATE: 'template',
  RETRY: 'retry',
}

export const SITE_EMAIL_API_SCHEDULE_DAYS: number = DASHBOARD_SCHEDULE_MAX_MS / SITE_MS_PER_DAY

export const SITE_EMAIL_API_RETRY_HOURS: number = DASHBOARD_IDEMPOTENCY_TTL_MS / SITE_MS_PER_HOUR

export const SITE_EMAIL_API_EMAIL_ID: string = 'em_02c41d09b7e4'

export const SITE_EMAIL_API_LIMITS: HomepageFact[] = [
  {
    id: 'recipients',
    icon: UsersThree,
    title: () => m['site.emailApi.recipientsTitle']({ count: DASHBOARD_RECIPIENTS_MAX }),
    line: () => m['site.emailApi.recipientsLine'](),
  },
  {
    id: 'batch',
    icon: Stack,
    title: () => m['site.emailApi.batchTitle']({ count: DASHBOARD_BATCH_MAX }),
    line: () => m['site.emailApi.batchLine'](),
  },
  {
    id: 'files',
    icon: Paperclip,
    title: () => m['site.emailApi.filesTitle']({ count: DASHBOARD_ATTACHMENTS_MAX }),
    line: () =>
      m['site.emailApi.filesLine']({ size: formatBytes(DASHBOARD_ATTACHMENTS_MAX_BYTES) }),
  },
  {
    id: 'later',
    icon: CalendarBlank,
    title: () => m['site.emailApi.laterTitle']({ count: SITE_EMAIL_API_SCHEDULE_DAYS }),
    line: () => m['site.emailApi.laterLine'](),
  },
]

export const SITE_EMAIL_API_STEPS: SiteStep[] = [
  {
    id: SITE_EMAIL_API_STEP_IDS.BATCH,
    icon: Stack,
    title: () => m['site.emailApi.stepBatchTitle'](),
    line: () => m['site.emailApi.stepBatchLine']({ count: DASHBOARD_BATCH_MAX }),
  },
  {
    id: SITE_EMAIL_API_STEP_IDS.LATER,
    icon: CalendarBlank,
    title: () => m['site.emailApi.stepLaterTitle'](),
    line: () => m['site.emailApi.stepLaterLine']({ count: SITE_EMAIL_API_SCHEDULE_DAYS }),
  },
  {
    id: SITE_EMAIL_API_STEP_IDS.FILES,
    icon: Paperclip,
    title: () => m['site.emailApi.stepFilesTitle'](),
    line: () => m['site.emailApi.stepFilesLine']({ count: DASHBOARD_ATTACHMENTS_MAX }),
  },
  {
    id: SITE_EMAIL_API_STEP_IDS.TEMPLATE,
    icon: Layout,
    title: () => m['site.emailApi.stepTemplateTitle'](),
    line: () => m['site.emailApi.stepTemplateLine'](),
  },
  {
    id: SITE_EMAIL_API_STEP_IDS.RETRY,
    icon: ArrowsClockwise,
    title: () => m['site.emailApi.stepRetryTitle'](),
    line: () => m['site.emailApi.stepRetryLine']({ count: SITE_EMAIL_API_RETRY_HOURS }),
  },
]

export const SITE_EMAIL_API_FACTS = (): PropertyListItem[] => [
  { id: 'to', label: m['site.emailApi.statusTo'](), value: HOMEPAGE_SEND_RECIPIENT, mono: true },
  {
    id: 'from',
    label: m['site.emailApi.statusFrom'](),
    value: `${HOMEPAGE_SEND_SENDER} <${HOMEPAGE_SEND_ADDRESS}>`,
  },
  { id: 'subject', label: m['site.emailApi.statusSubject'](), value: HOMEPAGE_SEND_SUBJECT },
  { id: 'id', label: m['site.emailApi.statusId'](), value: SITE_EMAIL_API_EMAIL_ID, mono: true },
]

export const SITE_EMAIL_API_EVENTS = (): TimelineItem[] => [
  {
    id: 'queued',
    title: m['homepage.console.statusQueued'](),
    description: m['site.emailApi.eventQueued'](),
    time: '09:30:00',
    tone: TIMELINE_TONES.NEUTRAL,
  },
  {
    id: 'sent',
    title: m['homepage.broadcasts.statusSent'](),
    description: m['site.emailApi.eventSent'](),
    time: '09:30:01',
    tone: TIMELINE_TONES.INFO,
  },
  {
    id: 'delivered',
    title: m['homepage.console.statusDelivered'](),
    description: m['site.emailApi.eventDelivered'](),
    time: '09:30:02',
    tone: TIMELINE_TONES.SUCCESS,
  },
  {
    id: 'opened',
    title: m['homepage.console.statusOpened'](),
    description: m['site.emailApi.eventOpened'](),
    time: '09:41:17',
    tone: TIMELINE_TONES.INFO,
  },
  {
    id: 'clicked',
    title: m['homepage.console.statusClicked'](),
    description: m['site.emailApi.eventClicked'](),
    time: '09:41:52',
    tone: TIMELINE_TONES.INFO,
  },
]

export const SITE_EMAIL_API_STATUSES: HomepageFact[] = [
  {
    id: 'delivered',
    icon: CheckCircle,
    title: () => m['site.emailApi.deliveredTitle'](),
    line: () => m['site.emailApi.deliveredLine'](),
  },
  {
    id: 'delayed',
    icon: ClockCountdown,
    title: () => m['site.emailApi.delayedTitle'](),
    line: () => m['site.emailApi.delayedLine'](),
  },
  {
    id: 'bounced',
    icon: Prohibit,
    title: () => m['site.emailApi.bouncedTitle'](),
    line: () => m['site.emailApi.bouncedLine'](),
  },
  {
    id: 'complained',
    icon: Warning,
    title: () => m['site.emailApi.complainedTitle'](),
    line: () => m['site.emailApi.complainedLine'](),
  },
]

export const SITE_EMAIL_API_DOORS: HomepageFact[] = HOMEPAGE_DOOR_STEPS.map((step) => ({
  id: step.id,
  icon: step.icon,
  title: step.title,
  line: step.line,
}))

export const SITE_EMAIL_API_RATE_QUESTION = (): FaqEntry => ({
  q: m['site.emailApi.rateQ'](),
  a: m['site.emailApi.rateA']({
    limit: DASHBOARD_KEY_REQUESTS_LIMIT,
    seconds: DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
    batch: DASHBOARD_BATCH_MAX,
  }),
})

export const SITE_EMAIL_API_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.emailApi.authQ'](), a: m['site.emailApi.authA']() },
  {
    q: m['site.emailApi.languagesQ'](),
    a: m['site.emailApi.languagesA']({ count: DOCS_GUIDE_PAGES.length }),
  },
  { q: m['site.emailApi.reactQ'](), a: m['site.emailApi.reactA']() },
  { q: m['site.emailApi.senderQ'](), a: m['site.emailApi.senderA']() },
  {
    q: m['site.emailApi.recipientsQ'](),
    a: m['site.emailApi.recipientsA']({ count: DASHBOARD_RECIPIENTS_MAX }),
  },
  { q: m['site.emailApi.batchQ'](), a: m['site.emailApi.batchA']() },
  {
    q: m['site.emailApi.retryQ'](),
    a: m['site.emailApi.retryA']({ count: SITE_EMAIL_API_RETRY_HOURS }),
  },
  { q: m['site.emailApi.laterQ'](), a: m['site.emailApi.laterA']() },
  { q: m['site.emailApi.filesQ'](), a: m['site.emailApi.filesA']() },
  { q: m['homepage.questions.smtpQ'](), a: m['homepage.questions.smtpA']() },
  SITE_EMAIL_API_RATE_QUESTION(),
  homepagePlanQuestions().free,
]
