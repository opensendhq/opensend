import {
  DASHBOARD_ASK_CHANGE_STATES,
  DASHBOARD_ASK_FAULT_MAX,
  DASHBOARD_ASK_FILE_NAMES_JOIN,
  DASHBOARD_ASK_KEPT_MAX,
  DASHBOARD_ASK_OFF_KEY,
  DASHBOARD_ASK_SENT_MAX,
  DASHBOARD_ASK_TEXT_MAX,
  dashboardAskBatchTitle,
  dashboardAskConfirmed,
  dashboardAskDeclined,
  dashboardAskFilesGone,
  dashboardAskWaiting,
} from '@/constants/dashboard-ask'
import type {
  DashboardAskAnswerParts,
  DashboardAskAttached,
  DashboardAskChange,
  DesignSystemAskEntry,
} from '@/types/interfaces/design-system-ask'
import type {
  DashboardApiAskMessage,
  DashboardApiAskReply,
  DashboardApiChatEntry,
  DashboardApiChatSummary,
} from '@/types/types/dashboard-api'
import type { DashboardAskFileNote } from '@repo/api/types/interfaces/dashboard-ask'
import type { AskHistoryEntry } from '@repo/ui/types/interfaces/ask'
import { errorData } from '@repo/client/lib/query-errors'
import { dashboardAgo } from '@/lib/dashboard-format'
import { ASK_ROLES } from '@repo/ui/constants/ask'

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

export const askKeepable = (entries: DesignSystemAskEntry[]): boolean =>
  entries.some(
    (entry) => entry.role === ASK_ROLES.ASSISTANT && !entry.pending && Boolean(entry.text),
  )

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
            shown: entry.change.shown,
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
