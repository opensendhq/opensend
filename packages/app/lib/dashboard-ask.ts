import {
  DASHBOARD_ASK_CHANGE_STATES,
  DASHBOARD_ASK_FAULT_MAX,
  DASHBOARD_ASK_KEPT_MAX,
  DASHBOARD_ASK_KEY_HUMP,
  DASHBOARD_ASK_LINK_FIELD,
  DASHBOARD_ASK_LINK_START,
  DASHBOARD_ASK_OFF_KEY,
  DASHBOARD_ASK_SECRET_FIELDS,
  DASHBOARD_ASK_SENT_MAX,
  DASHBOARD_ASK_TEXT_MAX,
  DASHBOARD_ASK_VALUE_MAX,
  dashboardAskConfirmed,
  dashboardAskDeclined,
  dashboardAskWaiting,
} from '@/constants/dashboard-ask'
import type {
  DashboardAskChange,
  DashboardAskSecret,
  DesignSystemAskEntry,
} from '@/types/interfaces/design-system-ask'
import type {
  DashboardApiAskMessage,
  DashboardApiChatEntry,
  DashboardApiChatSummary,
} from '@/types/types/dashboard-api'
import { dashboardAgo } from '@/lib/dashboard-format'
import { errorData } from '@repo/client/lib/query-errors'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import type { AskHistoryEntry } from '@repo/ui/types/interfaces/ask'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

const changeNoteOf = (change: DashboardAskChange): string =>
  change.state === DASHBOARD_ASK_CHANGE_STATES.DONE
    ? dashboardAskConfirmed(change.title)
    : change.state === DASHBOARD_ASK_CHANGE_STATES.DISMISSED
      ? dashboardAskDeclined(change.title)
      : dashboardAskWaiting(change.title)

const saidBy = (entry: DesignSystemAskEntry): string =>
  [entry.text ?? '', entry.change ? changeNoteOf(entry.change) : ''].filter(Boolean).join('\n')

export const askMessagesOf = (
  entries: DesignSystemAskEntry[],
  prompt: string,
): DashboardApiAskMessage[] => [
  ...entries
    .filter((entry) => !entry.pending && !entry.fault && !entry.off)
    .map((entry) => ({ role: entry.role, text: saidBy(entry) }))
    .filter((message) => message.text.length > 0)
    .slice(-DASHBOARD_ASK_SENT_MAX),
  { role: ASK_ROLES.USER, text: prompt },
]

export const askIsOff = (error: unknown): boolean =>
  errorData(error)?.messageKey === DASHBOARD_ASK_OFF_KEY

const labelOf = (key: string): string => {
  const spaced = key.replace(DASHBOARD_ASK_KEY_HUMP, '$1 $2').toLowerCase()
  return `${spaced.charAt(0).toUpperCase()}${spaced.slice(1)}`
}

const shortOf = (value: string): string =>
  value.length > DASHBOARD_ASK_VALUE_MAX ? `${value.slice(0, DASHBOARD_ASK_VALUE_MAX)}…` : value

const valueOf = (value: unknown): string => {
  if (typeof value === 'string') return shortOf(value)
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
    return shortOf(value.join(', '))
  }
  return shortOf(JSON.stringify(value) ?? '')
}

export const askInputRows = (input: Record<string, unknown>): PropertyListItem[] =>
  Object.entries(input)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => ({ id: key, label: labelOf(key), value: valueOf(value) }))

export const askSecretsOf = (result: Record<string, unknown> | null | undefined): DashboardAskSecret[] =>
  DASHBOARD_ASK_SECRET_FIELDS.flatMap((field) => {
    const value = result?.[field]
    return typeof value === 'string' && value ? [{ id: labelOf(field), value }] : []
  })

export const askLinkOf = (result: Record<string, unknown> | null | undefined): string | null => {
  const value = result?.[DASHBOARD_ASK_LINK_FIELD]
  return typeof value === 'string' && value.startsWith(DASHBOARD_ASK_LINK_START) ? value : null
}

export const askKeepable = (entries: DesignSystemAskEntry[]): boolean =>
  entries.some((entry) => entry.role === ASK_ROLES.ASSISTANT && !entry.pending && Boolean(entry.text))

export const askKeptEntries = (entries: DesignSystemAskEntry[]): DashboardApiChatEntry[] =>
  entries
    .filter((entry) => !entry.pending)
    .slice(-DASHBOARD_ASK_KEPT_MAX)
    .map((entry) => ({
      id: entry.id,
      role: entry.role,
      text: entry.text?.slice(0, DASHBOARD_ASK_TEXT_MAX),
      steps: entry.steps,
      fault: entry.fault?.slice(0, DASHBOARD_ASK_FAULT_MAX),
      off: entry.off,
      change: entry.change
        ? {
            call: entry.change.call,
            title: entry.change.title,
            description: entry.change.description,
            effect: entry.change.effect,
            input: entry.change.input,
            state:
              entry.change.state === DASHBOARD_ASK_CHANGE_STATES.BUSY
                ? DASHBOARD_ASK_CHANGE_STATES.WAITING
                : entry.change.state,
            fault: entry.change.fault?.slice(0, DASHBOARD_ASK_FAULT_MAX),
          }
        : undefined,
    }))

export const askHistoryOf = (chats: DashboardApiChatSummary[] | undefined): AskHistoryEntry[] =>
  (chats ?? []).map((chat) => ({
    id: chat.id,
    title: chat.title,
    caption: dashboardAgo(chat.updatedAt),
  }))
