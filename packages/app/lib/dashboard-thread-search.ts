import {
  DASHBOARD_THREAD_NEEDS,
  DASHBOARD_THREAD_TERM_DAYS,
  DASHBOARD_THREAD_TERM_END,
} from '@/constants/dashboard-threads'
import type { DashboardThreadNeed } from '@/types/types/dashboard-threads'
import {
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_THREAD_QUERY_DAY,
  DASHBOARD_THREAD_QUERY_FILES,
  DASHBOARD_THREAD_QUERY_KEYS,
  DASHBOARD_THREAD_QUERY_PART,
  DASHBOARD_THREAD_QUERY_WORDS,
  DASHBOARD_THREAD_STATUSES,
} from '@repo/api/constants/dashboard-inboxes'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardThreadQueryKey } from '@repo/api/types/types/dashboard-inboxes'
import { DAY_MS } from '@repo/ui/constants/lib'

const dayAt = (at: number): string => {
  const [day = ''] = new Date(at).toISOString().split('T')
  return day
}

const isDay = (value: string): boolean => {
  const at = DASHBOARD_THREAD_QUERY_DAY.test(value) ? Date.parse(value) : Number.NaN
  return !Number.isNaN(at) && dayAt(at) === value
}

const takesDay = (key: DashboardThreadQueryKey): boolean =>
  key === DASHBOARD_THREAD_QUERY_KEYS.AFTER || key === DASHBOARD_THREAD_QUERY_KEYS.BEFORE

const holds = (values: readonly string[], value: string): boolean => values.includes(value)

const needOf = (key: DashboardThreadQueryKey, value: string): DashboardThreadNeed | null => {
  const { LABEL, HAS, IS, IN } = DASHBOARD_THREAD_QUERY_KEYS
  const { PERSON, FILE, STATUS, FOLDER, DAY } = DASHBOARD_THREAD_NEEDS
  if (key === HAS) return holds(DASHBOARD_THREAD_QUERY_FILES, value) ? null : FILE
  if (key === IS) return holds(valuesOf(DASHBOARD_THREAD_STATUSES), value) ? null : STATUS
  if (key === IN) return holds(valuesOf(DASHBOARD_INBOX_FOLDERS), value) ? null : FOLDER
  if (takesDay(key)) return isDay(value) ? null : DAY
  if (value) return null
  return key === LABEL ? DASHBOARD_THREAD_NEEDS.LABEL : PERSON
}

export const threadSearchNeed = (query: string): DashboardThreadNeed | null => {
  let words = 0
  for (const [whole, minus, name, phrase, word] of query.matchAll(DASHBOARD_THREAD_QUERY_PART)) {
    const value = (phrase ?? word ?? '').trim().toLowerCase()
    if (!value) continue
    const alone = !name && phrase === undefined && value.endsWith(DASHBOARD_THREAD_TERM_END)
    const written = minus ? undefined : (name?.toLowerCase() ?? (alone ? value.slice(0, -1) : ''))
    const key = valuesOf(DASHBOARD_THREAD_QUERY_KEYS).find((known) => known === written)
    if (key) {
      const need = needOf(key, alone ? '' : value)
      if (need) return need
    } else if (whole.slice(minus ? 1 : 0).replaceAll('"', '').trim()) words += 1
  }
  return words > DASHBOARD_THREAD_QUERY_WORDS ? DASHBOARD_THREAD_NEEDS.WORDS : null
}

export const threadTermOf = (key: DashboardThreadQueryKey, now: number): string => {
  const { HAS, AFTER, BEFORE } = DASHBOARD_THREAD_QUERY_KEYS
  const [file = ''] = DASHBOARD_THREAD_QUERY_FILES
  const start = `${key}${DASHBOARD_THREAD_TERM_END}`
  if (key === HAS) return `${start}${file}`
  if (key === AFTER) return `${start}${dayAt(now - DASHBOARD_THREAD_TERM_DAYS * DAY_MS)}`
  return key === BEFORE ? `${start}${dayAt(now)}` : start
}

export const searchWithTerm = (query: string, term: string): string => {
  const start = term.slice(0, term.indexOf(DASHBOARD_THREAD_TERM_END) + 1)
  const isWhole = term !== start
  const replaced = (part: string): boolean =>
    isWhole ? part.startsWith(start) : part === start
  const kept = query.split(' ').filter((part) => part && !replaced(part.toLowerCase()))
  return [...kept, isWhole ? `${term} ` : term].join(' ')
}

export const termSpotIn = (text: string, key: DashboardThreadQueryKey): [number, number] =>
  takesDay(key)
    ? [text.lastIndexOf(DASHBOARD_THREAD_TERM_END) + 1, text.trimEnd().length]
    : [text.length, text.length]
