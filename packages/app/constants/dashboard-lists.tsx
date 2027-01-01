import {
  EnvelopeSimple,
  Globe,
  Key,
  Layout,
  ListMagnifyingGlass,
  Megaphone,
  Tray,
  TreeStructure,
  UsersThree,
  WebhooksLogo,
} from '@phosphor-icons/react'
import type { DashboardBlank, DashboardFieldKinds } from '@/types/interfaces/dashboard-lists'
import { dashboardAction } from '@/constants/dashboard-actions'
import type { DashboardScreen } from '@/types/types/dashboard'
import type { DataTableSlot } from '@repo/ui/types/types/ui'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import { TONE_VALUES } from '@repo/ui/constants/ui'

export const DASHBOARD_FILTER_ALL: string = 'all'

export const DASHBOARD_NO_MATCHES = (): DataTableSlot => ({
  tone: TONE_VALUES.SEARCH,
  title: m['dashboard.lists.noMatches.title'](),
  description: m['dashboard.lists.noMatches.description'](),
})

export const DASHBOARD_BLANKS: Partial<Record<DashboardScreen, DashboardBlank>> = {
  [DASHBOARD_SCREENS.EMAILS]: {
    icon: EnvelopeSimple,
    title: () => m['dashboard.lists.blanks.emails.title'](),
    description: () => m['dashboard.lists.blanks.emails.description'](),
  },
  [DASHBOARD_SCREENS.INBOXES]: {
    icon: Tray,
    title: () => m['dashboard.lists.blanks.inboxes.title'](),
    description: () => m['dashboard.lists.blanks.inboxes.description'](),
  },
  [DASHBOARD_SCREENS.BROADCASTS]: {
    icon: Megaphone,
    title: () => m['dashboard.lists.blanks.broadcasts.title'](),
    description: () => m['dashboard.lists.blanks.broadcasts.description'](),
  },
  [DASHBOARD_SCREENS.AUDIENCES]: {
    icon: UsersThree,
    title: () => m['dashboard.lists.blanks.audiences.title'](),
    description: () => m['dashboard.lists.blanks.audiences.description'](),
  },
  [DASHBOARD_SCREENS.TEMPLATES]: {
    icon: Layout,
    title: () => m['dashboard.lists.blanks.templates.title'](),
    description: () => m['dashboard.lists.blanks.templates.description'](),
  },
  [DASHBOARD_SCREENS.AUTOMATIONS]: {
    icon: TreeStructure,
    title: () => m['dashboard.lists.blanks.automations.title'](),
    description: () => m['dashboard.lists.blanks.automations.description'](),
  },
  [DASHBOARD_SCREENS.EVENTS]: {
    icon: TreeStructure,
    title: () => m['dashboard.lists.blanks.events.title'](),
    description: () => m['dashboard.lists.blanks.events.description'](),
  },
  [DASHBOARD_SCREENS.DOMAINS]: {
    icon: Globe,
    title: () => m['dashboard.lists.blanks.domains.title'](),
    description: () => m['dashboard.lists.blanks.domains.description'](),
  },
  [DASHBOARD_SCREENS.API_KEYS]: {
    icon: Key,
    title: () => m['dashboard.lists.blanks.apiKeys.title'](),
    description: () => m['dashboard.lists.blanks.apiKeys.description'](),
  },
  [DASHBOARD_SCREENS.WEBHOOKS]: {
    icon: WebhooksLogo,
    title: () => m['dashboard.lists.blanks.webhooks.title'](),
    description: () => m['dashboard.lists.blanks.webhooks.description'](),
  },
  [DASHBOARD_SCREENS.LOGS]: {
    icon: ListMagnifyingGlass,
    title: () => m['dashboard.lists.blanks.logs.title'](),
    description: () => m['dashboard.lists.blanks.logs.description'](),
  },
  [DASHBOARD_SCREENS.AUDIENCE]: {
    icon: UsersThree,
    title: () => m['dashboard.lists.blanks.audience.title'](),
    description: () => m['dashboard.lists.blanks.audience.description'](),
  },
  [DASHBOARD_SCREENS.RECEIVED]: {
    icon: EnvelopeSimple,
    title: () => m['dashboard.lists.blanks.received.title'](),
    description: () => m['dashboard.lists.blanks.received.description'](),
  },
  [DASHBOARD_SCREENS.SUPPRESSED]: {
    icon: EnvelopeSimple,
    title: () => m['dashboard.lists.blanks.suppressed.title'](),
    description: () => m['dashboard.lists.blanks.suppressed.description'](),
  },
}

export const dashboardEmpty = (
  screen: DashboardScreen,
  narrowed: boolean,
  onCreate?: () => void,
): DataTableSlot => {
  const blank = DASHBOARD_BLANKS[screen]
  if (narrowed || !blank) return DASHBOARD_NO_MATCHES()
  const action = dashboardAction(screen)
  return {
    icon: blank.icon,
    title: blank.title(),
    description: blank.description(),
    action:
      action && onCreate
        ? { label: action.label(), onClick: onCreate, icon: action.icon }
        : undefined,
  }
}

export const dashboardNothingArrives = (name: string): DataTableSlot => ({
  icon: Tray,
  title: m['dashboard.inboxes.neverTitle'](),
  description: m['dashboard.inboxes.neverLine']({ name }),
})

export const DASHBOARD_FIELD_KINDS: DashboardFieldKinds = {
  TEXT: 'text',
  SELECT: 'select',
  LONG: 'long',
  WHEN: 'when',
  FILES: 'files',
}

export const DASHBOARD_FIELD_NONE: string = 'none'

export const DASHBOARD_MORE_FIELDS_LABEL = (): string => m['dashboard.lists.moreFieldsLabel']()

export const DASHBOARD_CREATE_CANCEL = (): string => m['common.actions.cancel']()

export const DASHBOARD_PAIR_LINES: RegExp = /\n+/

export const DASHBOARD_PAIR_LIST: RegExp = /[\s,]+/

export const DASHBOARD_PAIR_SEPARATOR: string = '='

export const DASHBOARD_BASE64_CHUNK: number = 32768

export const dashboardPairs = (
  text: string | undefined,
  split: RegExp,
): Record<string, string> | undefined => {
  const pairs = (text ?? '')
    .split(split)
    .map((part) => part.trim())
    .filter((part) => part.indexOf(DASHBOARD_PAIR_SEPARATOR) > 0)
    .map((part): [string, string] => [
      part.slice(0, part.indexOf(DASHBOARD_PAIR_SEPARATOR)).trim(),
      part.slice(part.indexOf(DASHBOARD_PAIR_SEPARATOR) + 1).trim(),
    ])
  return pairs.length > 0 ? Object.fromEntries(pairs) : undefined
}

export const DASHBOARD_WHEN_INPUT: string = 'datetime-local'

export const DASHBOARD_ADDRESS_SPLIT: RegExp = /[\s,;]+/

export const DASHBOARD_LONG_FIELD_ROWS: number = 5

export const dashboardAddresses = (text: string | undefined): string[] | undefined => {
  const found = (text ?? '').split(DASHBOARD_ADDRESS_SPLIT).filter(Boolean)
  return found.length > 0 ? found : undefined
}

export const dashboardMomentOf = (local: string | undefined): string | undefined =>
  local ? new Date(local).toISOString() : undefined
