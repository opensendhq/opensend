import {
  DASHBOARD_STATUS,
  DASHBOARD_STATUS_DEGRADED,
  DASHBOARD_STATUS_DOWN,
  DASHBOARD_STATUS_OFF,
} from '@/constants/dashboard-plan'
import type {
  SiteStatusCheck,
  SiteStatusPart,
  SiteStatusPartKinds,
  SiteStatusStates,
} from '@/types/interfaces/site-status'
import type { SiteStatusState } from '@/types/types/site-status'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_NAME } from '@repo/api/constants/app-config'
import { DASHBOARD_SERVICE_IDS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { HTTP_METHODS } from '@repo/ui/constants/docs'
import { STATUS_KINDS, STATUS_STATES } from '@repo/ui/constants/status'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { StatusState } from '@repo/ui/types/interfaces/status'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_STATUS_STATES: SiteStatusStates = {
  CHECKING: 'checking',
  ANSWERING: 'answering',
  NOT_ANSWERING: 'not-answering',
}

export const SITE_STATUS_PART_KINDS: SiteStatusPartKinds = {
  LIVE: 'live',
  LOADED: 'loaded',
  WORKSPACE: 'workspace',
}

export const SITE_STATUS_QUERY_KEY: string[] = ['site-status']

export const SITE_STATUS_INTERVAL_MS: number = 15_000

export const SITE_STATUS_MS_PER_SECOND: number = 1000

export const SITE_STATUS_INTERVAL_SECONDS: number =
  SITE_STATUS_INTERVAL_MS / SITE_STATUS_MS_PER_SECOND

export const SITE_STATUS_CHECKS_MAX: number = 30

export const SITE_STATUS_REQUEST: string = `${HTTP_METHODS.GET} ${API_PATHS.DASHBOARD_HEALTH}`

export const SITE_STATUS_TIME_FORMAT: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
}

export const SITE_STATUS_LIST_FORMAT: Intl.ListFormatOptions = {
  style: 'long',
  type: 'disjunction',
}

export const SITE_STATUS_STRIP_CLASS: string =
  'grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1'

export const SITE_STATUS_SQUARE_CLASS: string = 'aspect-square w-full'

export const SITE_STATUS_EMPTY_CLASS: string = 'bg-gray-a3'

export const SITE_STATUS_PENDING_CLASS: string = 'bg-gray-a7'

export const SITE_STATUS_LOOKS: Record<SiteStatusState, StatusState> = {
  [SITE_STATUS_STATES.CHECKING]: {
    ...STATUS_STATES[STATUS_KINDS.UNKNOWN],
    label: () => m['site.status.stateChecking'](),
    pulse: false,
  },
  [SITE_STATUS_STATES.ANSWERING]: {
    ...STATUS_STATES[STATUS_KINDS.OPERATIONAL],
    label: () => m['site.status.stateAnswering'](),
  },
  [SITE_STATUS_STATES.NOT_ANSWERING]: {
    ...STATUS_STATES[STATUS_KINDS.OUTAGE],
    label: () => m['site.status.stateNotAnswering'](),
    pulse: false,
  },
}

export const SITE_STATUS_WORDS: Record<SiteStatusState, () => string> = {
  [SITE_STATUS_STATES.CHECKING]: () => m['site.status.wordChecking'](),
  [SITE_STATUS_STATES.ANSWERING]: () => m['site.status.wordAnswering'](),
  [SITE_STATUS_STATES.NOT_ANSWERING]: () => m['site.status.wordNotAnswering'](),
}

export const SITE_STATUS_WORKSPACE_LOOK: StatusState = {
  ...STATUS_STATES[STATUS_KINDS.UNKNOWN],
  label: () => m['site.status.wordWorkspace'](),
  pulse: false,
}

export const SITE_STATUS_PARTS: SiteStatusPart[] = [
  {
    id: DASHBOARD_SERVICE_IDS.API,
    kind: SITE_STATUS_PART_KINDS.LIVE,
    label: () => m['site.status.partApi'](),
    line: () => m['site.status.partApiLine']({ count: SITE_STATUS_INTERVAL_SECONDS }),
  },
  {
    id: 'app',
    kind: SITE_STATUS_PART_KINDS.LOADED,
    label: () => m['site.status.partApp'](),
    line: () => m['site.status.partAppLine'](),
  },
  {
    id: DASHBOARD_SERVICE_IDS.SENDING,
    kind: SITE_STATUS_PART_KINDS.WORKSPACE,
    label: () => m['site.status.partSending'](),
    line: () => m['site.status.partSendingLine']({ platform: APP_NAME }),
  },
  {
    id: DASHBOARD_SERVICE_IDS.RECEIVING,
    kind: SITE_STATUS_PART_KINDS.WORKSPACE,
    label: () => m['site.status.partReceiving'](),
    line: () => m['site.status.partReceivingLine']({ platform: APP_NAME }),
  },
  {
    id: DASHBOARD_SERVICE_IDS.WEBHOOKS,
    kind: SITE_STATUS_PART_KINDS.WORKSPACE,
    label: () => m['site.status.partWebhooks'](),
    line: () => m['site.status.partWebhooksLine'](),
  },
  {
    id: DASHBOARD_SERVICE_IDS.PAYMENTS,
    kind: SITE_STATUS_PART_KINDS.WORKSPACE,
    label: () => m['site.status.partPayments'](),
    line: () => m['site.status.partPaymentsLine'](),
  },
  {
    id: DASHBOARD_SERVICE_IDS.ASSISTANT,
    kind: SITE_STATUS_PART_KINDS.WORKSPACE,
    label: () => m['site.status.partAssistant'](),
    line: () => m['site.status.partAssistantLine'](),
  },
]

const partState = (part: SiteStatusPart, state: SiteStatusState): SiteStatusState | null => {
  if (part.kind === SITE_STATUS_PART_KINDS.LIVE) return state
  return part.kind === SITE_STATUS_PART_KINDS.LOADED ? SITE_STATUS_STATES.ANSWERING : null
}

const dashboardStates = (): string =>
  new Intl.ListFormat(getLocale(), SITE_STATUS_LIST_FORMAT).format(
    [DASHBOARD_STATUS, DASHBOARD_STATUS_OFF, DASHBOARD_STATUS_DEGRADED, DASHBOARD_STATUS_DOWN].map(
      (look) => look.label().toLowerCase(),
    ),
  )

export const siteStatusTime = (at: number): string =>
  new Intl.DateTimeFormat(getLocale(), SITE_STATUS_TIME_FORMAT).format(at)

export const siteStatusCheckLabel = (check: SiteStatusCheck): string =>
  check.ok
    ? m['site.status.checkAnswered']({ count: check.ms, time: siteStatusTime(check.at) })
    : m['site.status.checkFailed']({ time: siteStatusTime(check.at) })

export const siteStatusFacts = (last: SiteStatusCheck | null): PropertyListItem[] => [
  {
    id: 'last',
    label: m['site.status.lastLabel'](),
    value: last ? siteStatusTime(last.at) : m['site.status.lastNone'](),
  },
  {
    id: 'took',
    label: m['site.status.tookLabel'](),
    value: last ? m['site.status.tookMs']({ count: last.ms }) : m['site.status.lastNone'](),
  },
  { id: 'asks', label: m['site.status.asksLabel'](), value: SITE_STATUS_REQUEST, mono: true },
  {
    id: 'every',
    label: m['site.status.everyLabel'](),
    value: m['site.status.everySeconds']({ count: SITE_STATUS_INTERVAL_SECONDS }),
  },
]

export const siteStatusPartLook = (index: number, state: SiteStatusState): StatusState => {
  const part = SITE_STATUS_PARTS[index]
  const known = part ? partState(part, state) : null
  return known ? { ...SITE_STATUS_LOOKS[known], pulse: false } : SITE_STATUS_WORKSPACE_LOOK
}

export const siteStatusPartRows = (state: SiteStatusState): string[][] =>
  SITE_STATUS_PARTS.map((part) => {
    const known = partState(part, state)
    return [
      part.label(),
      known ? SITE_STATUS_WORDS[known]() : SITE_STATUS_WORKSPACE_LOOK.label(),
      part.line(),
    ]
  })

export const SITE_STATUS_PART_HEAD = (): string[] => [
  m['site.status.headPart'](),
  m['site.status.headState'](),
  m['site.status.headKnown'](),
]

export const SITE_STATUS_QUESTIONS = (): FaqEntry[] => [
  {
    q: m['site.status.checkQ'](),
    a: m['site.status.checkA']({
      path: API_PATHS.DASHBOARD_HEALTH,
      count: SITE_STATUS_INTERVAL_SECONDS,
    }),
  },
  {
    q: m['site.status.mailQ'](),
    a: m['site.status.mailA']({ platform: APP_NAME, states: dashboardStates() }),
  },
  { q: m['site.status.uptimeQ'](), a: m['site.status.uptimeA']() },
  { q: m['site.status.ownQ']({ product: PRODUCT_NAME }), a: m['site.status.ownA']() },
  { q: m['site.status.downQ'](), a: m['site.status.downA']() },
]
