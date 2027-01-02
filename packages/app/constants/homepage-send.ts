import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  HOMEPAGE_BROADCAST_RECIPIENTS,
  HOMEPAGE_DELIVERY_STATES,
  HOMEPAGE_DOORS,
  HOMEPAGE_SEND_OPERATION,
  HOMEPAGE_SEND_PARAMS,
  HOMEPAGE_SEND_RECIPIENT,
  HOMEPAGE_SEND_SUBJECT,
  HOMEPAGE_SEND_TEXT,
  HOMEPAGE_TEMPLATE_SUBJECT,
} from '@/constants/homepage'
import {
  BracketsCurly,
  CalendarBlank,
  Code,
  Layout,
  Megaphone,
  Receipt,
  Robot,
  TerminalWindow,
} from '@phosphor-icons/react'
import type { HomepageSendKindEntry, HomepageSendKinds } from '@/types/interfaces/homepage-send'
import { DASHBOARD_CALLS, DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'
import type { DesignSystemApiOperation } from '@/types/interfaces/design-system-api'
import type { HomepageDoorEntry, HomepageStep } from '@/types/interfaces/homepage'
import type { DesignSystemApiParams } from '@/types/types/design-system-api'
import { DESIGN_SYSTEM_API_LANGUAGES } from '@/constants/design-system-api'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { DASHBOARD_API_LEADING_SLASH } from '@/constants/dashboard-api'
import type { HomepageSendKind } from '@/types/types/homepage-send'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import type { HomepageDoor } from '@/types/types/homepage'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'
import { SITE_MS_PER_DAY } from '@/constants/site'

export const HOMEPAGE_SEND_KINDS: HomepageSendKinds = {
  TRANSACTIONAL: 'transactional',
  MARKETING: 'marketing',
  TEMPLATE: 'template',
  SCHEDULED: 'scheduled',
}

export const HOMEPAGE_SEND_KIND_ORDER: HomepageSendKind[] = [
  HOMEPAGE_SEND_KINDS.TRANSACTIONAL,
  HOMEPAGE_SEND_KINDS.MARKETING,
  HOMEPAGE_SEND_KINDS.TEMPLATE,
  HOMEPAGE_SEND_KINDS.SCHEDULED,
]

export const HOMEPAGE_SEND_BROADCAST_ID: string = 'bc_7d21f0a94c3e'

export const HOMEPAGE_SEND_TEMPLATE_ALIAS: string = 'order-shipped'

export const HOMEPAGE_SEND_NAME: string = 'Ada'

export const HOMEPAGE_SEND_ORDER: string = '#1042'

export const HOMEPAGE_SEND_TEMPLATE_PARAMS: DesignSystemApiParams = {
  to: HOMEPAGE_SEND_RECIPIENT,
  template: {
    id: HOMEPAGE_SEND_TEMPLATE_ALIAS,
    variables: { NAME: HOMEPAGE_SEND_NAME, ORDER: HOMEPAGE_SEND_ORDER },
  },
}

export const HOMEPAGE_SEND_TEMPLATE_TEXT: string = `Hi ${HOMEPAGE_SEND_NAME}, order ${HOMEPAGE_SEND_ORDER} left our warehouse today.`

export const HOMEPAGE_SEND_MARKETING_SUBJECT: string = 'Launch week starts on Monday'

export const HOMEPAGE_SEND_MARKETING_TEXT: string = `Hello ${HOMEPAGE_SEND_NAME}, here is what is new.`

export const HOMEPAGE_SEND_SCHEDULED_SUBJECT: string = 'Your weekly report'

export const HOMEPAGE_SEND_SCHEDULED_TEXT: string = 'Twelve new sign-ups this week.'

export const HOMEPAGE_SEND_SCHEDULED_HOUR: number = 9

export const HOMEPAGE_SEND_SCHEDULED_TIME: string = `${String(HOMEPAGE_SEND_SCHEDULED_HOUR).padStart(2, '0')}:00`

export const HOMEPAGE_SEND_MILLISECONDS: RegExp = /\.\d{3}Z$/

export const homepageSendTomorrow = (): string => {
  const day = new Date(Date.now() + SITE_MS_PER_DAY)
  day.setUTCHours(HOMEPAGE_SEND_SCHEDULED_HOUR, 0, 0, 0)
  return day.toISOString().replace(HOMEPAGE_SEND_MILLISECONDS, 'Z')
}

export const HOMEPAGE_SEND_EMAILS_PATH: string = API_PATHS.DASHBOARD_EMAILS

export const HOMEPAGE_SEND_BROADCAST_PATH: string = fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, {
  id: HOMEPAGE_SEND_BROADCAST_ID,
})

const pathOf = (path: string): string => path.replace(DASHBOARD_API_LEADING_SLASH, '')

const operationOf = (
  path: string,
  rest: Partial<DesignSystemApiOperation>,
): DesignSystemApiOperation => ({
  id: HOMEPAGE_SEND_OPERATION,
  title: m['homepage.api.emailsSend'](),
  ask: m['homepage.api.emailsSendAsk'](),
  method: HTTP_METHODS.POST,
  path: pathOf(path),
  call: DASHBOARD_CALLS.SEND,
  ...rest,
})

export const HOMEPAGE_SEND_KIND_ENTRIES: Record<HomepageSendKind, HomepageSendKindEntry> = {
  [HOMEPAGE_SEND_KINDS.TRANSACTIONAL]: {
    id: HOMEPAGE_SEND_KINDS.TRANSACTIONAL,
    icon: Receipt,
    label: () => m['homepage.send.kindTransactional'](),
    operation: () => operationOf(HOMEPAGE_SEND_EMAILS_PATH, { params: HOMEPAGE_SEND_PARAMS }),
    path: HOMEPAGE_SEND_EMAILS_PATH,
    end: HOMEPAGE_DELIVERY_STATES.DELIVERED,
    letter: {
      subject: HOMEPAGE_SEND_SUBJECT,
      text: HOMEPAGE_SEND_TEXT,
      when: () => m['homepage.send.now'](),
    },
  },
  [HOMEPAGE_SEND_KINDS.MARKETING]: {
    id: HOMEPAGE_SEND_KINDS.MARKETING,
    icon: Megaphone,
    label: () => m['homepage.send.kindMarketing'](),
    operation: () =>
      operationOf(HOMEPAGE_SEND_BROADCAST_PATH, {
        namespace: DASHBOARD_NAMESPACES.BROADCASTS,
        target: HOMEPAGE_SEND_BROADCAST_ID,
      }),
    path: HOMEPAGE_SEND_BROADCAST_PATH,
    answer: HOMEPAGE_SEND_BROADCAST_ID,
    end: HOMEPAGE_DELIVERY_STATES.DELIVERED,
    letter: {
      subject: HOMEPAGE_SEND_MARKETING_SUBJECT,
      text: HOMEPAGE_SEND_MARKETING_TEXT,
      when: () => m['homepage.send.now'](),
      foot: () => m['homepage.send.unsubscribe'](),
      note: () =>
        m['homepage.send.copies']({ count: HOMEPAGE_BROADCAST_RECIPIENTS.toLocaleString(getLocale()) }),
    },
  },
  [HOMEPAGE_SEND_KINDS.TEMPLATE]: {
    id: HOMEPAGE_SEND_KINDS.TEMPLATE,
    icon: Layout,
    label: () => m['homepage.send.kindTemplate'](),
    operation: () =>
      operationOf(HOMEPAGE_SEND_EMAILS_PATH, { params: HOMEPAGE_SEND_TEMPLATE_PARAMS }),
    path: HOMEPAGE_SEND_EMAILS_PATH,
    end: HOMEPAGE_DELIVERY_STATES.DELIVERED,
    letter: {
      subject: HOMEPAGE_TEMPLATE_SUBJECT,
      text: HOMEPAGE_SEND_TEMPLATE_TEXT,
      when: () => m['homepage.send.now'](),
    },
  },
  [HOMEPAGE_SEND_KINDS.SCHEDULED]: {
    id: HOMEPAGE_SEND_KINDS.SCHEDULED,
    icon: CalendarBlank,
    label: () => m['homepage.send.kindScheduled'](),
    operation: () =>
      operationOf(HOMEPAGE_SEND_EMAILS_PATH, {
        params: {
          ...HOMEPAGE_SEND_PARAMS,
          subject: HOMEPAGE_SEND_SCHEDULED_SUBJECT,
          html: `<p>${HOMEPAGE_SEND_SCHEDULED_TEXT}</p>`,
          scheduledAt: homepageSendTomorrow(),
        },
      }),
    path: HOMEPAGE_SEND_EMAILS_PATH,
    end: HOMEPAGE_DELIVERY_STATES.SCHEDULED,
    letter: {
      subject: HOMEPAGE_SEND_SCHEDULED_SUBJECT,
      text: HOMEPAGE_SEND_SCHEDULED_TEXT,
      when: () => m['homepage.send.tomorrow']({ time: HOMEPAGE_SEND_SCHEDULED_TIME }),
    },
  },
}

export const HOMEPAGE_DOOR_ENTRIES: Record<HomepageDoor, HomepageDoorEntry> = {
  [HOMEPAGE_DOORS.CODE]: {
    id: HOMEPAGE_DOORS.CODE,
    language: DESIGN_SYSTEM_API_LANGUAGES.NODE,
    email: 'em_02c41d09b7e4',
    caption: () => m['homepage.send.captionCode'](),
  },
  [HOMEPAGE_DOORS.TERMINAL]: {
    id: HOMEPAGE_DOORS.TERMINAL,
    language: DESIGN_SYSTEM_API_LANGUAGES.CLI,
    email: 'em_9a71c3e05f12',
    caption: () => m['homepage.send.captionTerminal'](),
  },
  [HOMEPAGE_DOORS.AGENT]: {
    id: HOMEPAGE_DOORS.AGENT,
    language: DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
    email: 'em_4d0be8a2c6f9',
    caption: () => m['homepage.send.captionAgent'](),
  },
  [HOMEPAGE_DOORS.REST]: {
    id: HOMEPAGE_DOORS.REST,
    language: DESIGN_SYSTEM_API_LANGUAGES.CURL,
    email: 'em_c7f3120a9d58',
    caption: () => m['homepage.send.captionRest'](),
  },
}

export const HOMEPAGE_DOOR_STEPS: HomepageStep[] = [
  {
    id: HOMEPAGE_DOORS.CODE,
    icon: Code,
    title: () => m['homepage.send.doorCode'](),
    line: () => m['homepage.send.doorCodeLine'](),
  },
  {
    id: HOMEPAGE_DOORS.REST,
    icon: BracketsCurly,
    title: () => m['homepage.send.doorRest'](),
    line: () => m['homepage.send.doorRestLine'](),
  },
  {
    id: HOMEPAGE_DOORS.TERMINAL,
    icon: TerminalWindow,
    title: () => m['homepage.send.doorTerminal'](),
    line: () =>
      siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
        ? m['homepage.send.doorTerminalLine']()
        : m['homepage.send.doorTerminalSoonLine'](),
  },
  {
    id: HOMEPAGE_DOORS.AGENT,
    icon: Robot,
    title: () => m['homepage.send.doorAgent'](),
    line: () => m['homepage.send.doorAgentLine'](),
  },
]
