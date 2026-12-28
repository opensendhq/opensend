import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import {
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_WIDE_FOLDERS,
  DASHBOARD_THREAD_QUERY_MAX,
  DASHBOARD_THREAD_QUERY_PEOPLE,
  DASHBOARD_THREAD_QUERY_WORDS,
} from '#api/constants/dashboard-inboxes'
import {
  DASHBOARD_RESEND_DATES_TURNED,
  DASHBOARD_RESEND_FOLDERS,
  DASHBOARD_RESEND_LABELS_MAX,
  DASHBOARD_RESEND_LIST_JOIN,
  DASHBOARD_RESEND_PEOPLE_MAX,
  DASHBOARD_RESEND_THREAD_CURSOR,
  DASHBOARD_RESEND_TIMESTAMP,
  dashboardResendCursorShape,
  dashboardResendDateShape,
  dashboardResendFlagShape,
  dashboardResendFolderShape,
  dashboardResendLabelsMany,
  dashboardResendPeopleMany,
  dashboardResendQueryLong,
  dashboardResendQueryWords,
  dashboardResendRepeated,
} from '#api/constants/dashboard-resend-inboxes'
import { inboxFlagOf } from '#api/lib/dashboard/inbox-rows'
import { resendCursorOf, resendInvalid } from '#api/lib/dashboard/resend-inbox-access'
import {
  dayStartOf,
  emptySearch,
  plainSearchOf,
  wordsAsked,
} from '#api/lib/dashboard/thread-search'
import type { DashboardThreadSearch } from '#api/types/interfaces/dashboard-inboxes'
import type {
  DashboardResendCursor,
  DashboardResendRequest,
  DashboardResendWanted,
} from '#api/types/interfaces/dashboard-resend'
import type {
  DashboardInboxFlag,
  DashboardInboxFolder,
} from '#api/types/types/dashboard-inboxes'

const valueOf = ({ query, queries }: DashboardResendRequest, name: string): string | undefined => {
  if ((queries[name]?.length ?? 0) > 1) throw resendInvalid(dashboardResendRepeated(name))
  return query[name]
}

const valuesIn = (request: DashboardResendRequest, name: string): string[] =>
  (valueOf(request, name) ?? '')
    .split(DASHBOARD_RESEND_LIST_JOIN)
    .map((value) => value.trim())
    .filter(Boolean)

const flagOf = (request: DashboardResendRequest, name: string): DashboardInboxFlag | null => {
  const value = valueOf(request, name)
  if (value === undefined) return null
  if (value !== String(true) && value !== String(false)) {
    throw resendInvalid(dashboardResendFlagShape(name))
  }
  return inboxFlagOf(value === String(true))
}

const momentIn = (value: string, ends: boolean): number | null => {
  const day = dayStartOf(value)
  if (day !== null) return ends ? day + DASHBOARD_DAY_MS - 1 : day
  const [, date, time, hours, minutes] = DASHBOARD_RESEND_TIMESTAMP.exec(value) ?? []
  if (!date || !time || dayStartOf(date) === null) return null
  const at = Date.parse(`${date}T${time}${hours ? `${hours}:${minutes}` : 'Z'}`)
  return Number.isNaN(at) ? null : at
}

const momentOf = (request: DashboardResendRequest, name: string, ends: boolean): number | null => {
  const value = valueOf(request, name)
  if (value === undefined) return null
  const at = momentIn(value, ends)
  if (at === null) throw resendInvalid(dashboardResendDateShape(name))
  return at
}

const searchIn = (request: DashboardResendRequest): DashboardThreadSearch => {
  const query = valueOf(request, 'query') ?? ''
  if (query.length > DASHBOARD_THREAD_QUERY_MAX) {
    throw resendInvalid(dashboardResendQueryLong(query.length))
  }
  const search = plainSearchOf(query)
  const words = wordsAsked(search)
  if (words > DASHBOARD_THREAD_QUERY_WORDS) throw resendInvalid(dashboardResendQueryWords(words))
  for (const name of DASHBOARD_THREAD_QUERY_PEOPLE) {
    const people = valuesIn(request, name)
    if (people.length > DASHBOARD_RESEND_PEOPLE_MAX) {
      throw resendInvalid(dashboardResendPeopleMany(name, people.length))
    }
    search[name] = people.map((person) => person.toLowerCase())
  }
  search.filed = flagOf(request, 'has_attachment')
  search.since = momentOf(request, 'start_date', false)
  search.until = momentOf(request, 'end_date', true)
  if (search.since !== null && search.until !== null && search.since > search.until) {
    throw resendInvalid(DASHBOARD_RESEND_DATES_TURNED)
  }
  return search
}

const foldersIn = (request: DashboardResendRequest, labelled: boolean): DashboardInboxFolder[] => {
  const wanted = valuesIn(request, 'folders').map((name) => {
    const folder = DASHBOARD_RESEND_FOLDERS.find((known) => known === name)
    if (!folder) throw resendInvalid(dashboardResendFolderShape(name))
    return folder
  })
  if (wanted.length > 0) return [...new Set(wanted)]
  return labelled ? [...DASHBOARD_INBOX_WIDE_FOLDERS] : [DASHBOARD_INBOX_FOLDERS.INBOX]
}

export const resendWantedOf = (
  request: DashboardResendRequest,
  searches: boolean,
): DashboardResendWanted => {
  const labels = [...new Set(valuesIn(request, 'labels'))]
  if (labels.length > DASHBOARD_RESEND_LABELS_MAX) {
    throw resendInvalid(dashboardResendLabelsMany(labels.length))
  }
  return {
    folders: foldersIn(request, labels.length > 0),
    labels,
    read: flagOf(request, 'read'),
    search: searches ? searchIn(request) : emptySearch(),
  }
}

const refuseOther = (name: string, id: string | undefined, date: string): void => {
  if (id !== undefined && !id.startsWith(DASHBOARD_RESEND_THREAD_CURSOR)) {
    throw resendInvalid(dashboardResendCursorShape(name, date))
  }
}

export const resendThreadCursorOf = (request: DashboardResendRequest): DashboardResendCursor => {
  const cursor = resendCursorOf(request)
  refuseOther('after', cursor.after, 'start_date')
  refuseOther('before', cursor.before, 'end_date')
  return cursor
}
