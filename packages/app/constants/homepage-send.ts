import { DASHBOARD_API_LEADING_SLASH } from '@/constants/dashboard-api'
import {
  HOMEPAGE_BROADCAST_RECIPIENTS,
  HOMEPAGE_DELIVERY_STATES,
  HOMEPAGE_SEND_OPERATION,
  HOMEPAGE_SEND_PARAMS,
  HOMEPAGE_SEND_RECIPIENT,
  HOMEPAGE_SEND_SUBJECT,
  HOMEPAGE_SEND_TEXT,
  HOMEPAGE_TEMPLATE_SUBJECT,
} from '@/constants/homepage'
import { SITE_MS_PER_DAY } from '@/constants/site'
import type { DesignSystemApiOperation } from '@/types/interfaces/design-system-api'
import type { HomepageSendKindEntry, HomepageSendKinds } from '@/types/interfaces/homepage-send'
import type { DesignSystemApiParams } from '@/types/types/design-system-api'
import type { HomepageSendKind } from '@/types/types/homepage-send'
import { CalendarBlank, Layout, Megaphone, Receipt } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CALLS, DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { HTTP_METHODS } from '@repo/ui/constants/docs'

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
        m['homepage.send.copies']({ count: HOMEPAGE_BROADCAST_RECIPIENTS.toLocaleString() }),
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
