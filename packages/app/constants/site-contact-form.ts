import type {
  SiteContactDraft,
  SiteContactProblems,
  SiteContactTopic,
} from '@/types/interfaces/site-contact-form'
import {
  Bug,
  ChatCircleText,
  CreditCard,
  DotsThree,
  Handshake,
  ShieldCheck,
} from '@phosphor-icons/react'
import {
  DASHBOARD_SUPPORT_MESSAGE_MIN,
  DASHBOARD_SUPPORT_TOPICS,
} from '@repo/api/constants/dashboard-support'
import type { DashboardSupportTopic } from '@repo/api/types/types/dashboard-support'
import { DASHBOARD_REFUSALS } from '@repo/api/constants/dashboard-sets'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL } from '@repo/ui/constants/lib'

export const SITE_CONTACT_TOPICS: SiteContactTopic[] = [
  {
    value: DASHBOARD_SUPPORT_TOPICS.QUESTION,
    icon: ChatCircleText,
    label: () => m['site.contactForm.topicQuestion'](),
  },
  {
    value: DASHBOARD_SUPPORT_TOPICS.BUG,
    icon: Bug,
    label: () => m['site.contactForm.topicBug'](),
  },
  {
    value: DASHBOARD_SUPPORT_TOPICS.BILLING,
    icon: CreditCard,
    label: () => m['site.contactForm.topicBilling'](),
  },
  {
    value: DASHBOARD_SUPPORT_TOPICS.SALES,
    icon: Handshake,
    label: () => m['site.contactForm.topicSales'](),
  },
  {
    value: DASHBOARD_SUPPORT_TOPICS.SECURITY,
    icon: ShieldCheck,
    label: () => m['site.contactForm.topicSecurity'](),
  },
  {
    value: DASHBOARD_SUPPORT_TOPICS.OTHER,
    icon: DotsThree,
    label: () => m['site.contactForm.topicOther'](),
  },
]

export const SITE_CONTACT_FIRST_TOPIC: DashboardSupportTopic = DASHBOARD_SUPPORT_TOPICS.QUESTION

export const SITE_CONTACT_TOPIC_PARAM: string = 'topic'

export const SITE_CONTACT_FORM_ID: string = 'write'

export const SITE_CONTACT_QUERY_KEY: readonly string[] = ['site', 'support-options']

export const SITE_CONTACT_SEND_KEYS: string[] = ['mod', 'enter']

export const SITE_CONTACT_TRAP_NAME: string = 'leaveBlank'

export const SITE_CONTACT_MAIL_SCHEME: string = 'mailto:'

export const SITE_CONTACT_MESSAGE_ROWS: number = 5

export const SITE_CONTACT_LABEL_CLASS: string = 'text-foreground text-sm font-medium'

export const SITE_CONTACT_HEAD_CLASS: string =
  'text-foreground flex items-center gap-2 border-b px-5 py-3 text-[11px] leading-4'

export const SITE_CONTACT_NOTE_CLASS: string =
  'text-muted-foreground grid min-h-10 min-w-0 content-start text-[13px] leading-5'

export const SITE_CONTACT_TRAP_CLASS: string =
  'pointer-events-none absolute -left-[9999px] size-0 opacity-0'

export const SITE_CONTACT_OPTIONS_STALE_MS: number = 300_000

export const SITE_CONTACT_NO_PROBLEMS: SiteContactProblems = { name: '', email: '', message: '' }

export const SITE_CONTACT_REFUSALS: Record<string, () => string> = {
  [DASHBOARD_REFUSALS.SUPPORT_OFF]: () => m['errors.dashboard.supportOff'](),
  [DASHBOARD_REFUSALS.SUPPORT_REFUSED]: () => m['errors.dashboard.supportRefused'](),
  [DASHBOARD_REFUSALS.SUPPORT_BUSY]: () => m['errors.dashboard.supportBusy'](),
  [DASHBOARD_REFUSALS.SUPPORT_UNDELIVERED]: () => m['errors.dashboard.supportUndelivered'](),
}

export const SITE_CONTACT_FAILED = (): string => m['site.contactForm.failed']()

export const SITE_CONTACT_UNREACHABLE = (): string => m['site.contactForm.unreachable']()

export const SITE_CONTACT_BOT_SLOW = (): string => m['site.contactForm.botSlow']()

export const siteContactProblems = (draft: SiteContactDraft): SiteContactProblems => ({
  name: draft.name.trim() ? '' : m['site.contactForm.nameMissing'](),
  email: EMAIL.test(draft.email.trim()) ? '' : m['site.contactForm.emailInvalid'](),
  message:
    draft.message.trim().length >= DASHBOARD_SUPPORT_MESSAGE_MIN
      ? ''
      : m['site.contactForm.messageShort']({ count: DASHBOARD_SUPPORT_MESSAGE_MIN }),
})

export const siteContactPath = (topic: DashboardSupportTopic): string =>
  `${APP_PATHS.CONTACT}?${SITE_CONTACT_TOPIC_PARAM}=${topic}#${SITE_CONTACT_FORM_ID}`
