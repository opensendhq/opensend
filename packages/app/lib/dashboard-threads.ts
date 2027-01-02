import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_THREAD_ACTS,
  DASHBOARD_THREAD_PARAMS,
  DASHBOARD_THREAD_TYPED_FOLDER,
  DASHBOARD_THREAD_TYPED_STATUS,
} from '@/constants/dashboard-threads'
import { DATA_TABLE_ROW_LINK_SELECTOR } from '@repo/ui/constants/focus'
import { DASHBOARD_THREAD_MOVED } from '@/constants/dashboard-thread-copy'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { dashboardAgo } from '@/lib/dashboard-format'
import type {
  DashboardThreadItem,
  DashboardThreadPlace,
  DashboardThreadTrail,
} from '@/types/interfaces/dashboard-threads'
import type { DashboardApiThreadSummary } from '@/types/types/dashboard-api'
import type {
  DashboardThreadAct,
  DashboardThreadEdit,
  DashboardThreadState,
} from '@/types/types/dashboard-threads'
import {
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_MOVES,
  DASHBOARD_INBOX_WIDE_FOLDERS,
} from '@repo/api/constants/dashboard-inboxes'
import type { DashboardInboxFolder } from '@repo/api/types/types/dashboard-inboxes'
import { valuesOf } from '@repo/api/constants/sets'
import { bareAddressOf } from '@repo/api/mail-address'
import { m } from '@repo/messages/paraglide/messages'

export const personNameOf = (person: string): string => {
  const at = person.lastIndexOf('<')
  const name = at > 0 ? person.slice(0, at).replaceAll('"', '').trim() : ''
  return name || bareAddressOf(person)
}

export const subjectShown = (subject: string): string =>
  subject || m['dashboard.threads.noSubject']()

export const threadPath = (
  id: string,
  { emailId, draftId }: DashboardThreadPlace = {},
): string => {
  const params = new URLSearchParams()
  if (emailId) params.set(DASHBOARD_THREAD_PARAMS.EMAIL, emailId)
  if (draftId) params.set(DASHBOARD_THREAD_PARAMS.DRAFT, draftId)
  const path = dashboardPath(DASHBOARD_SCREENS.THREAD, id)
  return params.size > 0 ? `${path}?${params.toString()}` : path
}

export const threadRowOf = (thread: DashboardApiThreadSummary): DashboardThreadItem => ({
  id: thread.id,
  people: thread.people.map(personNameOf).join(', ') || m['dashboard.threads.nobodyElse'](),
  emails: thread.emails,
  drafts: thread.drafts,
  subject: subjectShown(thread.subject),
  snippet: thread.snippet,
  unread: !thread.read,
  filed: thread.hasAttachments,
  labels: thread.labels,
  assignee: thread.assignee,
  active: dashboardAgo(thread.activeAt),
  matchedEmailId: thread.matchedEmailId,
  state: thread,
})

export const threadActsFor = (threads: readonly DashboardThreadState[]): DashboardThreadAct[] => {
  const { READ, UNREAD, ARCHIVE, INBOX, SPAM, NOT_SPAM, TRASH, DELETE } = DASHBOARD_THREAD_ACTS
  const folders = new Set(threads.map(({ folder }) => folder))
  const all = (folder: DashboardInboxFolder): boolean => folders.size === 1 && folders.has(folder)
  const spam = all(DASHBOARD_INBOX_FOLDERS.SPAM)
  const trash = all(DASHBOARD_INBOX_FOLDERS.TRASH)
  const put = all(DASHBOARD_INBOX_FOLDERS.ARCHIVE) || trash
  return [
    threads.some(({ read }) => !read) ? READ : UNREAD,
    spam ? NOT_SPAM : put ? INBOX : ARCHIVE,
    ...(spam || trash ? [] : [SPAM]),
    ...(trash ? [] : [TRASH]),
    DELETE,
  ]
}

export const threadRestored = (
  thread: DashboardThreadState,
  { folder, read, labels, addLabels, removeLabels, assignee }: DashboardThreadEdit,
): DashboardThreadEdit => ({
  ...(folder === undefined
    ? {}
    : {
        folder:
          dashboardFilterOf(thread.folder, valuesOf(DASHBOARD_INBOX_MOVES)) ??
          DASHBOARD_INBOX_MOVES.INBOX,
      }),
  ...(read === undefined ? {} : { read: thread.read }),
  ...(labels === undefined && addLabels === undefined && removeLabels === undefined
    ? {}
    : { labels: thread.labels.map(({ id }) => id) }),
  ...(assignee === undefined ? {} : { assignee: thread.assignee?.id ?? null }),
})

export const threadChangeTitle = ({
  folder,
  read,
  addLabels,
  removeLabels,
  assignee,
}: DashboardThreadEdit): string => {
  if (folder && addLabels) return m['dashboard.threads.done.filed']()
  if (folder) return DASHBOARD_THREAD_MOVED[folder]()
  if (read !== undefined) {
    return read ? m['dashboard.threads.done.read']() : m['dashboard.threads.done.unread']()
  }
  if (assignee) return m['dashboard.threads.done.assigned']()
  if (assignee === null) return m['dashboard.threads.done.unassigned']()
  return removeLabels
    ? m['dashboard.threads.done.unlabeled']()
    : m['dashboard.threads.done.labeled']()
}

export const threadsNamed = (threads: readonly DashboardThreadState[]): string => {
  const [first] = threads
  return first && threads.length === 1
    ? subjectShown(first.subject)
    : m['dashboard.threads.count']({ count: threads.length.toLocaleString(getLocale()) })
}

export const foldersShown = (query: string, filtered: boolean): DashboardInboxFolder[] => {
  const typed = [...query.matchAll(DASHBOARD_THREAD_TYPED_FOLDER)].flatMap(
    ([, name = '']) =>
      dashboardFilterOf(name.toLowerCase(), valuesOf(DASHBOARD_INBOX_FOLDERS)) ?? [],
  )
  if (typed.length > 0) return [...new Set(typed)]
  const asks = query.replace(DASHBOARD_THREAD_TYPED_STATUS, '').trim() !== ''
  return asks || filtered ? [...DASHBOARD_INBOX_WIDE_FOLDERS] : [DASHBOARD_INBOX_FOLDERS.INBOX]
}

export const threadTrailOf = (state: unknown): DashboardThreadTrail | null => {
  const { ids, list } = (state ?? {}) as Partial<DashboardThreadTrail>
  if (!Array.isArray(ids) || typeof list !== 'string' || !list.startsWith('/')) return null
  return { ids: ids.filter((id) => typeof id === 'string'), list }
}

export const focusRowAt = (index: number): boolean => {
  const rows = document.querySelectorAll<HTMLElement>(DATA_TABLE_ROW_LINK_SELECTOR)
  const row = rows[Math.min(index, rows.length - 1)]
  row?.focus()
  return row !== undefined
}

export const threadUnderFocus = <Thread extends Pick<DashboardThreadItem, 'id'>>(
  threads: readonly Thread[],
): Thread | undefined => {
  const row = document.activeElement?.closest('tr')
  const href = row?.querySelector(DATA_TABLE_ROW_LINK_SELECTOR)?.getAttribute('href') ?? ''
  const [path = ''] = href.split('?')
  return threads.find(({ id }) => threadPath(id) === path)
}
