import {
  DASHBOARD_ASK_BATCH_NOT_DONE,
  DASHBOARD_ASK_BATCH_SHOWN,
  DASHBOARD_ASK_CHANGE_STATES,
  DASHBOARD_ASK_FAULT_MAX,
  DASHBOARD_ASK_FILE_NAMES_JOIN,
  DASHBOARD_ASK_KEPT_MAX,
  DASHBOARD_ASK_KEY_HUMP,
  DASHBOARD_ASK_LINK_FIELD,
  DASHBOARD_ASK_LINK_START,
  DASHBOARD_ASK_OFF_KEY,
  DASHBOARD_ASK_SECRET_FIELDS,
  DASHBOARD_ASK_SENT_MAX,
  DASHBOARD_ASK_TEXT_MAX,
  DASHBOARD_ASK_VALUE_JOIN,
  DASHBOARD_ASK_VALUE_MAX,
  dashboardAskBatchRow,
  dashboardAskBatchSummary,
  dashboardAskBatchTitle,
  dashboardAskConfirmed,
  dashboardAskDeclined,
  dashboardAskFilesGone,
  dashboardAskWaiting,
} from '@/constants/dashboard-ask'
import type {
  DashboardAskAnswerParts,
  DashboardAskAttached,
  DashboardAskBatchItem,
  DashboardAskChange,
  DashboardAskSecret,
  DesignSystemAskEntry,
} from '@/types/interfaces/design-system-ask'
import type {
  DashboardApiAskMessage,
  DashboardApiAskReply,
  DashboardApiChatEntry,
  DashboardApiChatSummary,
} from '@/types/types/dashboard-api'
import { dashboardAgo } from '@/lib/dashboard-format'
import { DASHBOARD_REFUSAL_DETAILS } from '@repo/api/constants/dashboard-refusals'
import { DASHBOARD_OBJECTS, DASHBOARD_REFUSALS } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardAskFileNote } from '@repo/api/types/interfaces/dashboard-ask'
import { errorData, keyedText } from '@repo/client/lib/query-errors'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import type { AskHistoryEntry } from '@repo/ui/types/interfaces/ask'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const askChangeTitle = (change: DashboardAskChange): string =>
  change.batch ? dashboardAskBatchTitle(change.title, change.batch.length) : change.title

const changeNoteOf = (change: DashboardAskChange): string =>
  change.state === DASHBOARD_ASK_CHANGE_STATES.DONE
    ? dashboardAskConfirmed(askChangeTitle(change))
    : change.state === DASHBOARD_ASK_CHANGE_STATES.DISMISSED
      ? dashboardAskDeclined(askChangeTitle(change))
      : dashboardAskWaiting(askChangeTitle(change))

const filesNoteOf = (files: DashboardAskFileNote[] | undefined): string =>
  files?.length
    ? dashboardAskFilesGone(files.map((file) => file.name).join(DASHBOARD_ASK_FILE_NAMES_JOIN))
    : ''

const saidBy = (entry: DesignSystemAskEntry): string =>
  [entry.text ?? '', filesNoteOf(entry.files), entry.change ? changeNoteOf(entry.change) : '']
    .filter(Boolean)
    .join('\n')
    .slice(0, DASHBOARD_ASK_TEXT_MAX)

export const askFileNotesOf = (
  files: DashboardAskAttached[],
): DashboardAskFileNote[] | undefined =>
  files.length > 0 ? files.map((file) => ({ name: file.name, size: file.size })) : undefined

export const askMessagesOf = (
  entries: DesignSystemAskEntry[],
  prompt: string,
  files: DashboardAskAttached[] = [],
): DashboardApiAskMessage[] => [
  ...entries
    .filter((entry) => !entry.pending && !entry.fault && !entry.off)
    .map((entry) => ({ role: entry.role, text: saidBy(entry) }))
    .filter((message) => message.text.length > 0)
    .slice(-DASHBOARD_ASK_SENT_MAX),
  {
    role: ASK_ROLES.USER,
    text: prompt,
    files:
      files.length > 0
        ? files.map((file) => ({
            name: file.name,
            type: file.type || undefined,
            content: file.content,
          }))
        : undefined,
  },
]

export const askAnswerOf = (reply: DashboardApiAskReply): DashboardAskAnswerParts => ({
  text: reply.text,
  steps: reply.steps,
  change: reply.proposal
    ? { ...reply.proposal, state: DASHBOARD_ASK_CHANGE_STATES.WAITING }
    : undefined,
})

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

const present = (value: unknown): boolean => value !== undefined && value !== null && value !== ''

export const askInputRows = (input: Record<string, unknown>): PropertyListItem[] =>
  Object.entries(input)
    .filter(([, value]) => present(value))
    .map(([key, value]) => ({ id: key, label: labelOf(key), value: valueOf(value) }))

export const askBatchRows = (batch: Record<string, unknown>[]): PropertyListItem[] =>
  batch.slice(0, DASHBOARD_ASK_BATCH_SHOWN).map((input, index) => ({
    id: String(index),
    label: dashboardAskBatchRow(index + 1),
    value: shortOf(
      Object.values(input).filter(present).map(valueOf).join(DASHBOARD_ASK_VALUE_JOIN),
    ),
  }))

const batchItemsOf = (
  result: Record<string, unknown> | null | undefined,
): DashboardAskBatchItem[] | null => {
  if (result?.object !== DASHBOARD_OBJECTS.LIST || !Array.isArray(result.data)) return null
  return result.data.flatMap((item: unknown) =>
    isRecord(item) && typeof item.index === 'number'
      ? [
          {
            index: item.index,
            result: isRecord(item.result) ? item.result : null,
            error:
              isRecord(item.error) && typeof item.error.code === 'string'
                ? { code: item.error.code }
                : null,
          },
        ]
      : [],
  )
}

const faultOf = (code: string): string => {
  const refusal = valuesOf(DASHBOARD_REFUSALS).find((known) => known === code)
  const shown = refusal
    ? keyedText(DASHBOARD_REFUSAL_DETAILS[refusal].messageKey, { reason: '' })?.trim()
    : undefined
  return shown || DASHBOARD_ASK_BATCH_NOT_DONE()
}

export const askBatchOutcome = (
  result: Record<string, unknown> | null | undefined,
): string[] | null => {
  const items = batchItemsOf(result)
  if (!items) return null
  const refused = items.filter((item) => item.error !== null)
  return [
    dashboardAskBatchSummary(items.length - refused.length, items.length),
    ...refused.map(
      (item) => `${dashboardAskBatchRow(item.index + 1)}: ${faultOf(item.error?.code ?? '')}`,
    ),
  ]
}

const secretsIn = (result: Record<string, unknown> | null | undefined): DashboardAskSecret[] =>
  DASHBOARD_ASK_SECRET_FIELDS.flatMap((field) => {
    const value = result?.[field]
    return typeof value === 'string' && value ? [{ id: labelOf(field), value }] : []
  })

export const askSecretsOf = (
  result: Record<string, unknown> | null | undefined,
): DashboardAskSecret[] => {
  const items = batchItemsOf(result)
  if (!items) return secretsIn(result)
  return items.flatMap((item) =>
    secretsIn(item.result).map((secret) => ({
      ...secret,
      id: `${secret.id}, ${dashboardAskBatchRow(item.index + 1)}`,
    })),
  )
}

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
      files: entry.files,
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
            batch: entry.change.batch,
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
