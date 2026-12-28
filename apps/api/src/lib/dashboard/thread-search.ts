import {
  DASHBOARD_EMAIL_DIRECTION_FIELD,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FLAGS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_ID_FIELD,
  DASHBOARD_INBOX_WIDE_FOLDERS,
  DASHBOARD_THREAD_FIND_FIELD,
  DASHBOARD_THREAD_ID_FIELD,
  DASHBOARD_THREAD_QUERY_DATE,
  DASHBOARD_THREAD_QUERY_DAY,
  DASHBOARD_THREAD_QUERY_FILES,
  DASHBOARD_THREAD_QUERY_HAS,
  DASHBOARD_THREAD_QUERY_IN,
  DASHBOARD_THREAD_QUERY_IS,
  DASHBOARD_THREAD_QUERY_KEYS,
  DASHBOARD_THREAD_QUERY_LONG,
  DASHBOARD_THREAD_QUERY_PART,
  DASHBOARD_THREAD_QUERY_PEOPLE,
  DASHBOARD_THREAD_QUERY_WORDS,
  DASHBOARD_THREAD_SENT_FIELD,
  DASHBOARD_THREAD_SHELF_FIELD,
  DASHBOARD_THREAD_STATUSES,
  DASHBOARD_THREAD_WAITING_FIELD,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { invalidBecause } from '#api/lib/dashboard/errors'
import { inboxShelfOf } from '#api/lib/dashboard/inbox-rows'
import { dayKeyOf } from '#api/lib/dashboard/page'
import type { DashboardRowMatch } from '#api/types/interfaces/dashboard'
import type {
  DashboardThreadPlace,
  DashboardThreadSearch,
  DashboardThreadWanted,
} from '#api/types/interfaces/dashboard-inboxes'
import type {
  DashboardInboxDirection,
  DashboardInboxFolder,
} from '#api/types/types/dashboard-inboxes'

export const emptySearch = (): DashboardThreadSearch => ({
  all: [],
  none: [],
  from: [],
  to: [],
  cc: [],
  bcc: [],
  labels: [],
  folders: [],
  read: null,
  filed: null,
  since: null,
  until: null,
})

const isFolder = (value: string): value is DashboardInboxFolder =>
  valuesOf(DASHBOARD_INBOX_FOLDERS).some((folder) => folder === value)

export const dayStartOf = (day: string): number | null => {
  const at = DASHBOARD_THREAD_QUERY_DAY.test(day) ? Date.parse(day) : Number.NaN
  return Number.isNaN(at) || dayKeyOf(at) !== day ? null : at
}

const dayGiven = (value: string): number => {
  const at = dayStartOf(value)
  if (at === null) throw invalidBecause(DASHBOARD_THREAD_QUERY_DATE)
  return at
}

const filterTaken = (search: DashboardThreadSearch, key: string, value: string): boolean => {
  const { LABEL, HAS, IS, IN, AFTER, BEFORE } = DASHBOARD_THREAD_QUERY_KEYS
  const text = value.toLowerCase()
  const person = DASHBOARD_THREAD_QUERY_PEOPLE.find((name) => name === key)
  if (person) {
    search[person].push(text)
    return true
  }
  if (key === LABEL) {
    search.labels.push(value)
    return true
  }
  if (key === HAS) {
    if (!DASHBOARD_THREAD_QUERY_FILES.includes(text)) throw invalidBecause(DASHBOARD_THREAD_QUERY_HAS)
    search.filed = DASHBOARD_INBOX_FLAGS.YES
    return true
  }
  if (key === IS) {
    const read = text === DASHBOARD_THREAD_STATUSES.READ
    if (!read && text !== DASHBOARD_THREAD_STATUSES.UNREAD) {
      throw invalidBecause(DASHBOARD_THREAD_QUERY_IS)
    }
    search.read = read ? DASHBOARD_INBOX_FLAGS.YES : DASHBOARD_INBOX_FLAGS.NO
    return true
  }
  if (key === IN) {
    if (!isFolder(text)) throw invalidBecause(DASHBOARD_THREAD_QUERY_IN)
    search.folders.push(text)
    return true
  }
  if (key === AFTER) search.since = dayGiven(text)
  else if (key === BEFORE) search.until = dayGiven(text) - 1
  else return false
  return true
}

const searchRead = (q: string, filters: boolean): DashboardThreadSearch => {
  const search = emptySearch()
  for (const [whole, minus, name, phrase, word] of q.matchAll(DASHBOARD_THREAD_QUERY_PART)) {
    const key = (name ?? '').toLowerCase()
    const value = (phrase ?? word ?? '').trim()
    if (!value) continue
    if (filters && key && !minus && filterTaken(search, key, value)) continue
    const known = phrase !== undefined && !key
    const text = (known ? value : whole.slice(minus ? 1 : 0)).replaceAll('"', '').toLowerCase()
    if (text.trim()) (minus ? search.none : search.all).push(text.trim())
  }
  return search
}

export const wordsAsked = ({ all, none }: DashboardThreadSearch): number => all.length + none.length

export const plainSearchOf = (q: string): DashboardThreadSearch => searchRead(q, false)

export const searchOf = (q: string): DashboardThreadSearch => {
  const search = searchRead(q, true)
  if (wordsAsked(search) > DASHBOARD_THREAD_QUERY_WORDS) {
    throw invalidBecause(DASHBOARD_THREAD_QUERY_LONG)
  }
  return search
}

export const asksEmails = (search: DashboardThreadSearch): boolean =>
  search.filed !== null ||
  search.since !== null ||
  search.until !== null ||
  [search.all, search.none, search.from, search.to, search.cc, search.bcc].some(
    (values) => values.length > 0,
  )

const peopleAsked = (search: DashboardThreadSearch): Record<string, string[]> =>
  Object.fromEntries(
    DASHBOARD_THREAD_QUERY_PEOPLE.flatMap((key) =>
      search[key].length > 0 ? [[`${DASHBOARD_THREAD_FIND_FIELD}.${key}`, search[key]]] : [],
    ),
  )

export const emailMatchOf = (
  workspaceId: string,
  { inbox, search }: DashboardThreadWanted,
  direction: DashboardInboxDirection | null,
): DashboardRowMatch => ({
  workspaceId,
  filters: {
    ...(inbox ? { [DASHBOARD_INBOX_ID_FIELD]: inbox.id } : {}),
    ...(direction ? { [DASHBOARD_EMAIL_DIRECTION_FIELD]: direction } : {}),
    ...(search.filed ? { filed: search.filed } : {}),
  },
  words: { all: search.all, none: search.none },
  containing: peopleAsked(search),
  ...(search.since === null ? {} : { since: search.since }),
  ...(search.until === null ? {} : { until: search.until }),
})

const placesAsked = (folders: readonly DashboardInboxFolder[]): DashboardThreadPlace[] => {
  const { INBOX, SENT } = DASHBOARD_INBOX_FOLDERS
  const { INBOUND, OUTBOUND } = DASHBOARD_INBOX_DIRECTIONS
  if (DASHBOARD_INBOX_WIDE_FOLDERS.every((folder) => folders.includes(folder))) {
    return [{ folders: [...folders], direction: null }]
  }
  const rest = folders.filter((folder) => folder !== INBOX && folder !== SENT)
  return [
    ...(folders.includes(INBOX) ? [{ folders: [INBOX], direction: INBOUND }] : []),
    ...(folders.includes(SENT)
      ? [{ folders: [...DASHBOARD_INBOX_WIDE_FOLDERS], direction: OUTBOUND }]
      : []),
    ...(rest.length > 0 ? [{ folders: rest, direction: null }] : []),
  ]
}

export const directionIn = (
  folders: readonly DashboardInboxFolder[],
  folder: DashboardInboxFolder,
): DashboardInboxDirection | null => {
  const [first, ...others] = placesAsked(folders).filter((place) => place.folders.includes(folder))
  return others.length === 0 ? (first?.direction ?? null) : null
}

const placeMatchOf = (
  workspaceId: string,
  wanted: DashboardThreadWanted,
  { folders, direction }: DashboardThreadPlace,
): DashboardRowMatch => {
  const { inbox, search } = wanted
  const sent = direction === DASHBOARD_INBOX_DIRECTIONS.OUTBOUND
  const [folder] = folders
  const placed: Partial<DashboardRowMatch> =
    inbox && sent
      ? { filters: { [DASHBOARD_THREAD_SENT_FIELD]: inbox.id } }
      : inbox && folder && folders.length === 1
        ? { filters: { [DASHBOARD_THREAD_SHELF_FIELD]: inboxShelfOf(inbox.id, folder) } }
        : {
            filters: inbox ? { [DASHBOARD_INBOX_ID_FIELD]: inbox.id } : {},
            among: { folder: folders },
          }
  return {
    workspaceId,
    ...placed,
    ...(asksEmails(search) || (sent && !inbox)
      ? {
          linked: {
            collection: DASHBOARD_COLLECTIONS.INBOX_EMAILS,
            field: DASHBOARD_THREAD_ID_FIELD,
            match: emailMatchOf(workspaceId, wanted, direction),
          },
        }
      : {}),
  }
}

export const threadMatchOf = (
  workspaceId: string,
  wanted: DashboardThreadWanted,
): DashboardRowMatch => {
  const { inbox, folders, labelIds, read, assigneeId } = wanted
  const [way, ...others] = placesAsked(folders).map((place) =>
    placeMatchOf(workspaceId, wanted, place),
  )
  const only = others.length === 0 ? way : undefined
  const waits =
    inbox !== null &&
    folders.every((folder) => folder === DASHBOARD_INBOX_FOLDERS.INBOX) &&
    read === DASHBOARD_INBOX_FLAGS.NO
  return {
    ...(only ?? { workspaceId, either: way ? [way, ...others] : [] }),
    filters: {
      ...(only ? only.filters : inbox ? { [DASHBOARD_INBOX_ID_FIELD]: inbox.id } : {}),
      ...(waits ? { [DASHBOARD_THREAD_WAITING_FIELD]: inbox.id } : {}),
      ...(read && !waits ? { read } : {}),
      ...(assigneeId === null ? {} : { assigneeId }),
    },
    ...(labelIds.length > 0 ? { holding: { labelIds } } : {}),
  }
}

export const foldersFor = (
  given: DashboardInboxFolder | undefined,
  search: DashboardThreadSearch,
  wide: boolean,
): DashboardInboxFolder[] => {
  if (given) return [given]
  if (search.folders.length > 0) return [...new Set(search.folders)]
  return wide || asksEmails(search) || search.labels.length > 0
    ? [...DASHBOARD_INBOX_WIDE_FOLDERS]
    : [DASHBOARD_INBOX_FOLDERS.INBOX]
}
