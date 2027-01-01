import {
  ADMIN_CHOICES,
  ADMIN_EMAIL_ORIGINS,
  ADMIN_OFFSET_MAX,
  ADMIN_PAGE_SIZE,
  ADMIN_PAGE_SIZE_MAX,
  ADMIN_QUERY,
  ADMIN_SEARCH_MAX,
  ADMIN_SIGN_IN_METHODS,
  ADMIN_SYSTEM_MAIL_HAPPENINGS,
  ADMIN_UNKNOWN,
  ADMIN_VISIT_KINDS,
} from '#api/constants/admin-contract'
import {
  ADMIN_COUNT,
  ADMIN_ID_MAX,
  ADMIN_LETTER_ID,
  ADMIN_NETWORK_MAX,
  ADMIN_RECIPIENT_MAX,
  ADMIN_WORD,
} from '#api/constants/admin-data'
import {
  ADMIN_ALL_TIME_FROM_DAY,
  ADMIN_RANGE_MAX_DAYS,
  ADMIN_SPAN_MAX_DAYS,
  ADMIN_SPAN_PRESETS,
  ADMIN_TIME_DEFAULT,
  ADMIN_TIME_PRESETS,
} from '#api/constants/admin-ranges'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_REGIONS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_VISIT_COUNTRY,
  DASHBOARD_VISIT_IPV4,
  DASHBOARD_VISIT_IPV6,
  DASHBOARD_VISIT_SURFACES,
} from '#api/constants/dashboard-visits'
import { DASHBOARD_ACTIVITY_KINDS } from '#api/constants/dashboard-activity'
import { DASHBOARD_NOTICE_OUTCOMES } from '#api/constants/dashboard-notices'
import { DAY_MS } from '#api/constants/generals'
import { DAY_KEY_PATTERN, TIME_RANGES } from '#api/constants/ranges'
import { valuesOf } from '#api/constants/sets'
import { adminBadInput, adminMissing } from '#api/lib/admin/refusal'
import {
  adminCustomWindow,
  adminDayKey,
  adminDayStart,
  adminPresetWindow,
} from '#api/lib/admin/window'
import type {
  AdminDomainsInput,
  AdminEmailsInput,
  AdminMailboxesInput,
  AdminPage,
  AdminReceivedInput,
  AdminSystemMailFeedInput,
  AdminSystemMailsInput,
  AdminSystemMailWaitingInput,
  AdminUserActivityInput,
  AdminUsersInput,
  AdminVisitsInput,
  AdminWindow,
  AdminWorkspacesInput,
} from '#api/types/interfaces/admin-data'
import type { TimePreset } from '#api/types/types/ranges'

const given = (query: URLSearchParams, name: string): string => (query.get(name) ?? '').trim()

const countOf = (query: URLSearchParams, name: string, fallback: number, max: number): number => {
  const text = given(query, name)
  if (!text) return fallback
  if (!ADMIN_COUNT.test(text)) throw adminBadInput(name)
  const value = Number(text)
  if (value > max) throw adminBadInput(name)
  return value
}

const choiceOf = <Value extends string>(
  query: URLSearchParams,
  name: string,
  allowed: readonly Value[],
): Value | null => {
  const text = given(query, name)
  if (!text) return null
  const found = allowed.find((value) => value === text)
  if (found === undefined) throw adminBadInput(name)
  return found
}

const wordOf = (query: URLSearchParams, name: string, shape: RegExp): string => {
  const text = given(query, name)
  if (text && text !== ADMIN_UNKNOWN && !shape.test(text)) throw adminBadInput(name)
  return text
}

const dayOf = (query: URLSearchParams, name: string): string => {
  const text = given(query, name)
  if (!DAY_KEY_PATTERN.test(text)) throw adminBadInput(name)
  const at = adminDayStart(text)
  if (Number.isNaN(at) || adminDayKey(at) !== text) throw adminBadInput(name)
  return text
}

const customWindowOf = (query: URLSearchParams, now: number, maxDays: number): AdminWindow => {
  const from = dayOf(query, ADMIN_QUERY.FROM)
  const to = dayOf(query, ADMIN_QUERY.TO)
  if (adminDayStart(from) > now + DAY_MS) throw adminBadInput(ADMIN_QUERY.FROM)
  if (from > to) throw adminBadInput(ADMIN_QUERY.TO)
  const span = (adminDayStart(to) - adminDayStart(from)) / DAY_MS + 1
  if (span > maxDays) throw adminBadInput(ADMIN_QUERY.TO)
  return adminCustomWindow(from, to, now)
}

const networkOf = (query: URLSearchParams): string => {
  const text = given(query, ADMIN_QUERY.NETWORK).toLowerCase()
  if (!text) return ''
  const shaped = DASHBOARD_VISIT_IPV4.test(text) || DASHBOARD_VISIT_IPV6.test(text)
  if (text.length > ADMIN_NETWORK_MAX || !shaped) throw adminBadInput(ADMIN_QUERY.NETWORK)
  return text
}

export const adminIdOf = (id: string): string => {
  const text = id.trim()
  if (!text || text.length > ADMIN_ID_MAX) throw adminMissing()
  return text
}

export const adminPageOf = (query: URLSearchParams): AdminPage => {
  const limit = countOf(query, ADMIN_QUERY.LIMIT, ADMIN_PAGE_SIZE, ADMIN_PAGE_SIZE_MAX)
  if (limit < 1) throw adminBadInput(ADMIN_QUERY.LIMIT)
  return { limit, offset: countOf(query, ADMIN_QUERY.OFFSET, 0, ADMIN_OFFSET_MAX) }
}

export const adminSearchOf = (query: URLSearchParams): string => {
  const text = given(query, ADMIN_QUERY.SEARCH)
  if (text.length > ADMIN_SEARCH_MAX) throw adminBadInput(ADMIN_QUERY.SEARCH)
  return text
}

const presetWindowOf = (range: string, now: number, presets: TimePreset[]): AdminWindow => {
  const preset = presets.find((entry) => entry === range)
  if (!preset) throw adminBadInput(ADMIN_QUERY.RANGE)
  return adminPresetWindow(preset, now)
}

const withoutDays = (query: URLSearchParams): void => {
  if (given(query, ADMIN_QUERY.FROM) || given(query, ADMIN_QUERY.TO)) {
    throw adminBadInput(ADMIN_QUERY.RANGE)
  }
}

export const adminSpanOf = (query: URLSearchParams, now: number): AdminWindow | null => {
  const range = given(query, ADMIN_QUERY.RANGE)
  if (range !== TIME_RANGES.CUSTOM) withoutDays(query)
  if (!range || range === TIME_RANGES.ALL) return null
  return range === TIME_RANGES.CUSTOM
    ? customWindowOf(query, now, ADMIN_SPAN_MAX_DAYS)
    : presetWindowOf(range, now, ADMIN_SPAN_PRESETS)
}

export const adminPeriodOf = (query: URLSearchParams, now: number): AdminWindow => {
  const range = given(query, ADMIN_QUERY.RANGE)
  if (range !== TIME_RANGES.CUSTOM) withoutDays(query)
  if (!range) return adminPresetWindow(ADMIN_TIME_DEFAULT, now)
  if (range === TIME_RANGES.ALL) return adminCustomWindow(ADMIN_ALL_TIME_FROM_DAY, adminDayKey(now), now)
  return range === TIME_RANGES.CUSTOM
    ? customWindowOf(query, now, ADMIN_RANGE_MAX_DAYS)
    : presetWindowOf(range, now, ADMIN_TIME_PRESETS)
}

export const adminUsersInput = (query: URLSearchParams, now: number): AdminUsersInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  method: choiceOf(query, ADMIN_QUERY.METHOD, valuesOf(ADMIN_SIGN_IN_METHODS)),
  verified: choiceOf(query, ADMIN_QUERY.VERIFIED, valuesOf(ADMIN_CHOICES)),
  twoFactor: choiceOf(query, ADMIN_QUERY.TWO_FACTOR, valuesOf(ADMIN_CHOICES)),
  window: adminSpanOf(query, now),
})

export const adminWorkspacesInput = (
  query: URLSearchParams,
  now: number,
): AdminWorkspacesInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  plan: wordOf(query, ADMIN_QUERY.PLAN, ADMIN_WORD),
  window: adminSpanOf(query, now),
})

const recipientOf = (query: URLSearchParams): string => {
  const text = given(query, ADMIN_QUERY.RECIPIENT).trim()
  if (text.length > ADMIN_RECIPIENT_MAX) throw adminBadInput(ADMIN_QUERY.RECIPIENT)
  return text
}

export const adminSystemMailsInput = (
  query: URLSearchParams,
  now: number,
): AdminSystemMailsInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  letter: wordOf(query, ADMIN_QUERY.LETTER, ADMIN_LETTER_ID),
  happened: choiceOf(query, ADMIN_QUERY.HAPPENED, valuesOf(ADMIN_SYSTEM_MAIL_HAPPENINGS)),
  recipient: recipientOf(query),
  workspace: idOf(query, ADMIN_QUERY.WORKSPACE),
  window: adminSpanOf(query, now),
})

export const adminSystemMailFeedInput = (
  query: URLSearchParams,
  now: number,
): AdminSystemMailFeedInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  happened: choiceOf(query, ADMIN_QUERY.HAPPENED, valuesOf(ADMIN_SYSTEM_MAIL_HAPPENINGS)),
  window: adminSpanOf(query, now),
})

export const adminSystemMailWaitingInput = (
  query: URLSearchParams,
): AdminSystemMailWaitingInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  state:
    choiceOf(query, ADMIN_QUERY.STATUS, valuesOf(DASHBOARD_NOTICE_OUTCOMES)) ??
    DASHBOARD_NOTICE_OUTCOMES.WAITING,
  workspace: idOf(query, ADMIN_QUERY.WORKSPACE),
})

export const adminEmailsInput = (query: URLSearchParams, now: number): AdminEmailsInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  status: choiceOf(query, ADMIN_QUERY.STATUS, valuesOf(DASHBOARD_EMAIL_STATUSES)) ?? '',
  mode: choiceOf(query, ADMIN_QUERY.MODE, valuesOf(DASHBOARD_MODES)) ?? '',
  origin: choiceOf(query, ADMIN_QUERY.ORIGIN, valuesOf(ADMIN_EMAIL_ORIGINS)) ?? '',
  workspace: idOf(query, ADMIN_QUERY.WORKSPACE),
  window: adminSpanOf(query, now),
})

const idOf = (query: URLSearchParams, name: string): string => {
  const text = given(query, name)
  if (text.length > ADMIN_ID_MAX) throw adminBadInput(name)
  return text
}

export const adminDomainsInput = (query: URLSearchParams, now: number): AdminDomainsInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  status: choiceOf(query, ADMIN_QUERY.STATUS, valuesOf(DASHBOARD_DOMAIN_STATUSES)) ?? '',
  region: choiceOf(query, ADMIN_QUERY.REGION, valuesOf(DASHBOARD_REGIONS)) ?? '',
  receiving: choiceOf(query, ADMIN_QUERY.RECEIVING, valuesOf(ADMIN_CHOICES)),
  workspace: idOf(query, ADMIN_QUERY.WORKSPACE),
  window: adminSpanOf(query, now),
})

export const adminMailboxesInput = (query: URLSearchParams, now: number): AdminMailboxesInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  spam: choiceOf(query, ADMIN_QUERY.SPAM, valuesOf(ADMIN_CHOICES)),
  window: adminSpanOf(query, now),
})

export const adminReceivedInput = (query: URLSearchParams, now: number): AdminReceivedInput => ({
  ...adminPageOf(query),
  search: adminSearchOf(query),
  mailbox: idOf(query, ADMIN_QUERY.MAILBOX),
  spam: choiceOf(query, ADMIN_QUERY.SPAM, valuesOf(ADMIN_CHOICES)),
  files: choiceOf(query, ADMIN_QUERY.FILES, valuesOf(ADMIN_CHOICES)),
  window: adminSpanOf(query, now),
})

export const adminUserActivityInput = (
  query: URLSearchParams,
  userId: string,
  now: number,
): AdminUserActivityInput => ({
  ...adminPageOf(query),
  userId,
  search: adminSearchOf(query),
  kind: choiceOf(query, ADMIN_QUERY.KIND, valuesOf(DASHBOARD_ACTIVITY_KINDS)) ?? '',
  window: adminSpanOf(query, now),
})

export const adminVisitsInput = (query: URLSearchParams, now: number): AdminVisitsInput => ({
  ...adminPageOf(query),
  window: adminPeriodOf(query, now),
  search: adminSearchOf(query),
  kind:
    choiceOf(query, ADMIN_QUERY.KIND, valuesOf(ADMIN_VISIT_KINDS)) ?? ADMIN_VISIT_KINDS.PEOPLE,
  signed: choiceOf(query, ADMIN_QUERY.SIGNED, valuesOf(ADMIN_CHOICES)),
  surface: choiceOf(query, ADMIN_QUERY.SURFACE, valuesOf(DASHBOARD_VISIT_SURFACES)) ?? '',
  network: networkOf(query),
  country: wordOf(query, ADMIN_QUERY.COUNTRY, DASHBOARD_VISIT_COUNTRY),
  browser: wordOf(query, ADMIN_QUERY.BROWSER, ADMIN_WORD),
  system: wordOf(query, ADMIN_QUERY.SYSTEM, ADMIN_WORD),
  device: wordOf(query, ADMIN_QUERY.DEVICE, ADMIN_WORD),
})
