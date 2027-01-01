import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_CALLS, DASHBOARD_NAMESPACES } from '#api/constants/dashboard-sets'
import type {
  DashboardActivityKinds,
  DashboardActivityLimits,
  DashboardActivityLogEvents,
  DashboardActivityOutcomes,
  DashboardActivityWhere,
  DashboardActivityTarget,
  DashboardActivityWays,
} from '#api/types/interfaces/dashboard-activity'
import type { DashboardActivityKind } from '#api/types/types/dashboard-activity'
import { DASHBOARD_VISIT_BROWSERS, DASHBOARD_VISIT_DEVICES, DASHBOARD_VISIT_SYSTEMS } from '#api/constants/dashboard-visits'

export const DASHBOARD_ACTIVITY_KINDS: DashboardActivityKinds = {
  PAGE: 'page',
  QUERY: 'query',
  CLICK: 'click',
  SUBMIT: 'submit',
  ACTION: 'action',
}

export const DASHBOARD_ACTIVITY_SENT_KINDS: DashboardActivityKind[] = [
  DASHBOARD_ACTIVITY_KINDS.QUERY,
  DASHBOARD_ACTIVITY_KINDS.CLICK,
  DASHBOARD_ACTIVITY_KINDS.SUBMIT,
]

export const DASHBOARD_ACTIVITY_WAYS: DashboardActivityWays = {
  DASHBOARD: 'dashboard',
  API: 'api',
  MCP: 'mcp',
}

export const DASHBOARD_ACTIVITY_OUTCOMES: DashboardActivityOutcomes = {
  DONE: 'done',
  REFUSED: 'refused',
  FAILED: 'failed',
}

export const DASHBOARD_ACTIVITY_EVENTS_MAX: number = 50

export const DASHBOARD_ACTIVITY_BODY_MAX: number = 65_536

export const DASHBOARD_ACTIVITY_LABEL_MAX: number = 160

export const DASHBOARD_ACTIVITY_TITLE_MAX: number = 256

export const DASHBOARD_ACTIVITY_QUERY_MAX: number = 2048

export const DASHBOARD_ACTIVITY_FIELDS_MAX: number = 40

export const DASHBOARD_ACTIVITY_ID_MAX: number = 64

export const DASHBOARD_ACTIVITY_KEYS_MAX: number = 4

export const DASHBOARD_ACTIVITY_POSITION_MAX: number = 100_000

export const DASHBOARD_ACTIVITY_BUTTON_MAX: number = 8

export const DASHBOARD_ACTIVITY_MODIFIERS: string[] = ['alt', 'ctrl', 'meta', 'shift']

export const DASHBOARD_ACTIVITY_PER_USER: number = 120

export const DASHBOARD_ACTIVITY_WINDOW_MS: number = 60_000

export const DASHBOARD_ACTIVITY_USER_KIND: string = 'activity_user'

export const DASHBOARD_ACTIVITY_DAY_CHARACTERS: number = 5_000_000

export const DASHBOARD_ACTIVITY_DAY_KIND: string = 'activity_day'

export const DASHBOARD_ACTIVITY_CLOCK_SLACK_MS: number = 10 * 60_000

export const DASHBOARD_ACTIVITY_DEPTH_MAX: number = 6

export const DASHBOARD_ACTIVITY_HIDDEN: string = '[hidden]'

export const DASHBOARD_ACTIVITY_TOO_LARGE: string = '[too large]'

export const DASHBOARD_ACTIVITY_DATA_MAX: number = 32_768

export const DASHBOARD_ACTIVITY_LIMITS: DashboardActivityLimits[] = [
  { text: 2000, entries: 50 },
  { text: 200, entries: 10 },
]

export const DASHBOARD_ACTIVITY_UNRECORDED_METHODS: string[] = [
  `${DASHBOARD_NAMESPACES.ACCOUNT}.${DASHBOARD_CALLS.REMOVE}`,
]

export const DASHBOARD_ACTIVITY_NO_PLACE: DashboardActivityWhere = {
  ip: null,
  countryCode: null,
  regionName: null,
  city: null,
  timezone: null,
  asnName: null,
  userAgent: '',
  browser: DASHBOARD_VISIT_BROWSERS.OTHER,
  system: DASHBOARD_VISIT_SYSTEMS.OTHER,
  device: DASHBOARD_VISIT_DEVICES.OTHER,
}

export const DASHBOARD_ACTIVITY_DEEPER: string = '[deeper]'

export const DASHBOARD_ACTIVITY_QUERY_DEPTH: number = 3

export const DASHBOARD_ACTIVITY_MORE: string = '[more]'

export const DASHBOARD_ACTIVITY_SECRET_PARTS: string[] = [
  'password',
  'passcode',
  'secret',
  'token',
  'signature',
  'verifier',
  'credential',
  'cookie',
  'authorization',
  'privatekey',
  'apikey',
]

export const DASHBOARD_ACTIVITY_SECRET_NAMES: string[] = [
  'otp',
  'code',
  'key',
  'sig',
  'state',
  'hash',
  'jwt',
  'ticket',
  'session',
  'challenge',
  'codechallenge',
  'pin',
  'cvc',
  'cvv',
]

export const DASHBOARD_ACTIVITY_SECRET_ENDS: string[] = ['key', 'code']

export const DASHBOARD_ACTIVITY_PLAIN_NAMES: string[] = [
  'errorcode',
  'statuscode',
  'countrycode',
  'regioncode',
  'continentcode',
  'currencycode',
  'languagecode',
  'postalcode',
  'zipcode',
]

export const DASHBOARD_ACTIVITY_NAME_NOISE: RegExp = /[^a-z]/g

export const DASHBOARD_ACTIVITY_NO_TARGET: DashboardActivityTarget = {
  tag: null,
  role: null,
  label: null,
  href: null,
  name: null,
  elementId: null,
  type: null,
  checked: null,
  fields: null,
}

export const dashboardActivityHides = (name: string): boolean => {
  const plain = name.toLowerCase().replace(DASHBOARD_ACTIVITY_NAME_NOISE, '')
  if (DASHBOARD_ACTIVITY_PLAIN_NAMES.includes(plain)) return false
  return (
    DASHBOARD_ACTIVITY_SECRET_NAMES.includes(plain) ||
    DASHBOARD_ACTIVITY_SECRET_ENDS.some((end) => plain.endsWith(end)) ||
    DASHBOARD_ACTIVITY_SECRET_PARTS.some((part) => plain.includes(part))
  )
}

const queryHidden = (query: string, depth: number): string => {
  const kept = new URLSearchParams()
  for (const [name, value] of new URLSearchParams(query)) {
    kept.append(name, dashboardActivityHides(name) ? DASHBOARD_ACTIVITY_HIDDEN : addressHidden(value, depth))
  }
  return kept.toString()
}

const addressHidden = (value: string, depth: number): string => {
  const at = value.indexOf('?')
  if (at === -1) return value
  if (depth >= DASHBOARD_ACTIVITY_QUERY_DEPTH) return DASHBOARD_ACTIVITY_DEEPER
  return `${value.slice(0, at)}?${queryHidden(value.slice(at + 1), depth + 1)}`
}

export const dashboardActivityQuery = (search: string | null | undefined): string | null => {
  const text = (search ?? '').trim()
  const bare = text.startsWith('?') ? text.slice(1) : text
  const written = queryHidden(bare, 0)
  return written ? written.slice(0, DASHBOARD_ACTIVITY_QUERY_MAX) : null
}

export const DASHBOARD_ACTIVITY_SIGNED_PATHS: string[] = [
  API_PATHS.DASHBOARD_DOWNLOAD,
  API_PATHS.DASHBOARD_INLINE,
  API_PATHS.DASHBOARD_UNSUBSCRIBE,
  API_PATHS.DASHBOARD_TRACKED_OPEN,
  API_PATHS.DASHBOARD_TRACKED_LINK,
]

export const dashboardActivityPath = (path: string): string => {
  const signed = DASHBOARD_ACTIVITY_SIGNED_PATHS.map((pattern) =>
    pattern.slice(0, pattern.indexOf(':')),
  ).find((start) => path.startsWith(start))
  return signed ? `${signed}${DASHBOARD_ACTIVITY_HIDDEN}` : path
}

export const DASHBOARD_ACTIVITY_LOG_SCOPE: string = 'activity'

export const DASHBOARD_ACTIVITY_LOG_EVENTS: DashboardActivityLogEvents = {
  UNRECORDED: 'activity_unrecorded',
  ACTION_UNRECORDED: 'activity_action_unrecorded',
}
