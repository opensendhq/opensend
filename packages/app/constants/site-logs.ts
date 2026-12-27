import {
  DASHBOARD_CALLS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_LOG_OUTCOMES,
  DASHBOARD_MODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
} from '@repo/api/constants/dashboard-sets'
import {
  ArrowBendDownRight,
  Cube,
  DownloadSimple,
  Funnel,
  Key,
  LockKey,
  PaperPlaneTilt,
  Prohibit,
  Sparkle,
  TerminalWindow,
  TrayArrowDown,
  UserCircle,
  WarningCircle,
  Wrench,
} from '@phosphor-icons/react'
import type { SiteLogsChip, SiteLogsEntry, SiteLogsFilters } from '@/types/interfaces/site-logs'
import { HOMEPAGE_API_DOMAIN_ID, HOMEPAGE_API_EMAIL_ID } from '@/constants/homepage-console'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import { DASHBOARD_LOG_STATUS_FILTERS } from '@/constants/dashboard-log-lists'
import { DASHBOARD_REQUEST_ID_HEADER } from '@repo/api/constants/dashboard'
import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import type { DashboardApiLog } from '@/types/types/dashboard-api'
import type { DashboardLog } from '@/types/interfaces/dashboard'
import type { HomepageFact } from '@/types/interfaces/homepage'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type { SiteLogsFilter } from '@/types/types/site-logs'
import { DASHBOARD_LOG_COLUMNS } from '@/constants/dashboard'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import { API_PATHS } from '@repo/api/constants/api-paths'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { SiteStep } from '@/types/interfaces/site'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const logPath = (path: string): string => path.slice(API_PATHS.DASHBOARD.length + 1)

const methods = (): DashboardDocsMethodSummary[] =>
  DOCS_RESOURCES.flatMap((resource) => resource.methods)

const toolOf = (namespace: string, call: string): string =>
  methods().find((method) => method.name === `${namespace}.${call}`)?.tool ?? ''

const logsList = (): DashboardDocsMethodSummary | undefined =>
  methods().find((method) => method.name === `${DASHBOARD_NAMESPACES.LOGS}.${DASHBOARD_CALLS.LIST}`)

export const SITE_LOGS_FILTERS: SiteLogsFilters = {
  KEY: 'key',
  OUTCOME: 'outcome',
  OBJECT: 'object',
  TOOL: 'tool',
}

export const SITE_LOGS_KEY_SERVER: string = 'Production server'

export const SITE_LOGS_KEY_SITE: string = 'Marketing site'

export const SITE_LOGS_KEY_AGENT: string = 'Support agent'

export const SITE_LOGS_LIVE_MS: number = 2600

export const SITE_LOGS_LIVE_ROWS: number = 6

export const SITE_LOGS_AGES: number[] = [2, 3, 5, 8, 13, 21]

export const SITE_LOGS_TIME_COLUMN: string = 'time'

export const SITE_LOGS_SEND_TOOL: string = toolOf(DASHBOARD_NAMESPACES.EMAILS, DASHBOARD_CALLS.SEND)

export const SITE_LOGS_COMPACT_COLUMNS = (): DataColumn<DashboardLog>[] =>
  DASHBOARD_LOG_COLUMNS().filter((column) => column.id !== SITE_LOGS_TIME_COLUMN)

export const SITE_LOGS_LIVE_COLUMNS = (): DataColumn<DashboardLog>[] =>
  DASHBOARD_LOG_COLUMNS().map((column) =>
    column.id === SITE_LOGS_TIME_COLUMN ? { ...column, hideBelow: DATA_HIDE_BELOWS.MD } : column,
  )

export const SITE_LOGS_ENTRIES: SiteLogsEntry[] = [
  {
    id: 'log_10',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: logPath(API_PATHS.DASHBOARD_EMAILS),
    status: 200,
    durationMs: 124,
    key: SITE_LOGS_KEY_SERVER,
    outcome: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    touched: HOMEPAGE_API_EMAIL_ID,
  },
  {
    id: 'log_09',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: API_PATHS.DASHBOARD_MCP.slice(1),
    status: 200,
    durationMs: 96,
    key: SITE_LOGS_KEY_AGENT,
    outcome: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    tool: SITE_LOGS_SEND_TOOL,
    touched: 'em_9a71c3e05f12',
  },
  {
    id: 'log_08',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: logPath(API_PATHS.DASHBOARD_EMAILS),
    status: 422,
    durationMs: 17,
    key: SITE_LOGS_KEY_SITE,
    outcome: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
    reason: DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING,
  },
  {
    id: 'log_07',
    method: DASHBOARD_HTTP_METHODS.GET,
    path: logPath(fillPath(API_PATHS.DASHBOARD_EMAIL, { id: HOMEPAGE_API_EMAIL_ID })),
    status: 200,
    durationMs: 38,
    key: SITE_LOGS_KEY_SERVER,
    outcome: DASHBOARD_LOG_OUTCOMES.SUCCESS,
  },
  {
    id: 'log_06',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: logPath(fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id: HOMEPAGE_API_DOMAIN_ID })),
    status: 200,
    durationMs: 211,
    key: SITE_LOGS_KEY_SERVER,
    outcome: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    touched: HOMEPAGE_API_DOMAIN_ID,
  },
  {
    id: 'log_05',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: logPath(API_PATHS.DASHBOARD_EMAILS),
    status: 403,
    durationMs: 12,
    key: SITE_LOGS_KEY_SITE,
    outcome: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
    reason: DASHBOARD_REFUSALS.KEY_DOMAIN,
  },
  {
    id: 'log_04',
    method: DASHBOARD_HTTP_METHODS.DELETE,
    path: logPath(fillPath(API_PATHS.DASHBOARD_API_KEY, { id: 'key_09' })),
    status: 404,
    durationMs: 21,
    key: SITE_LOGS_KEY_SERVER,
    outcome: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
    reason: DASHBOARD_ERROR_CODES.NOT_FOUND,
  },
  {
    id: 'log_03',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: logPath(API_PATHS.DASHBOARD_EMAILS),
    status: 503,
    durationMs: 902,
    key: SITE_LOGS_KEY_SERVER,
    outcome: DASHBOARD_LOG_OUTCOMES.SERVER_ERROR,
    reason: DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE,
  },
  {
    id: 'log_02',
    method: DASHBOARD_HTTP_METHODS.PATCH,
    path: logPath(fillPath(API_PATHS.DASHBOARD_EMAIL, { id: HOMEPAGE_API_EMAIL_ID })),
    status: 200,
    durationMs: 58,
    key: SITE_LOGS_KEY_SERVER,
    outcome: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    touched: HOMEPAGE_API_EMAIL_ID,
  },
  {
    id: 'log_01',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: API_PATHS.DASHBOARD_MCP.slice(1),
    status: 200,
    durationMs: 41,
    key: SITE_LOGS_KEY_AGENT,
    outcome: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    tool: SITE_LOGS_SEND_TOOL,
    touched: 'em_4d0be8a2c6f9',
  },
]

const rowOf = (entry: SiteLogsEntry, position: number): DashboardLog => ({
  id: entry.id,
  method: entry.method,
  path: entry.path,
  status: entry.status,
  duration: `${entry.durationMs} ms`,
  time:
    position === 0
      ? m['homepage.send.now']()
      : m['site.logs.agoMinutes']({ count: SITE_LOGS_AGES.at(position - 1) ?? position }),
  reason: entry.reason,
  tool: entry.tool,
})

export const siteLogsLive = (turn: number): DashboardLog[] => {
  const count = SITE_LOGS_ENTRIES.length
  const top = (count - (turn % count)) % count
  return Array.from({ length: Math.min(SITE_LOGS_LIVE_ROWS, count) }, (_, position) => {
    const entry = SITE_LOGS_ENTRIES.at((top + position) % count)
    return entry ? [rowOf(entry, position)] : []
  }).flat()
}

const matches = (filter: SiteLogsFilter, entry: SiteLogsEntry): boolean => {
  if (filter === SITE_LOGS_FILTERS.KEY) return entry.key === SITE_LOGS_KEY_SITE
  if (filter === SITE_LOGS_FILTERS.OUTCOME) {
    return entry.outcome === DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR
  }
  if (filter === SITE_LOGS_FILTERS.OBJECT) return entry.touched === HOMEPAGE_API_EMAIL_ID
  return entry.tool === SITE_LOGS_SEND_TOOL
}

export const siteLogsFiltered = (filter: SiteLogsFilter): DashboardLog[] =>
  SITE_LOGS_ENTRIES.filter((entry) => matches(filter, entry)).map((entry, position) =>
    rowOf(entry, position + 1),
  )

export const SITE_LOGS_FILTER_CHIPS: Record<SiteLogsFilter, SiteLogsChip> = {
  [SITE_LOGS_FILTERS.KEY]: {
    icon: Key,
    label: () => m['site.logs.filterKey'](),
    value: () => SITE_LOGS_KEY_SITE,
  },
  [SITE_LOGS_FILTERS.OUTCOME]: {
    icon: Funnel,
    label: () => m['site.logs.filterOutcome'](),
    value: () =>
      DASHBOARD_LOG_STATUS_FILTERS().find(
        (option) => option.value === DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
      )?.label ?? DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
  },
  [SITE_LOGS_FILTERS.OBJECT]: {
    icon: Cube,
    label: () => m['site.logs.filterObject'](),
    value: () => HOMEPAGE_API_EMAIL_ID,
  },
  [SITE_LOGS_FILTERS.TOOL]: {
    icon: Wrench,
    label: () => m['site.logs.filterTool'](),
    value: () => SITE_LOGS_SEND_TOOL,
  },
}

export const SITE_LOGS_OPENED = (): DashboardApiLog => {
  const fault = DOCS_INDEX.errors.find(
    (error) => error.code === DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING,
  )
  return {
    object: DASHBOARD_OBJECTS.LOG,
    id: 'log_08',
    method: DASHBOARD_HTTP_METHODS.POST,
    path: API_PATHS.DASHBOARD_EMAILS.slice(API_PATHS.DASHBOARD.length),
    status: fault?.status ?? 422,
    outcome: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
    durationMs: 17,
    keyId: 'key_05',
    mode: DASHBOARD_MODES.LIVE,
    userAgent: 'curl/8.7.1',
    requestId: 'req_08',
    error: fault ? { type: fault.type, code: fault.code, message: fault.message } : null,
    resource: null,
    tool: null,
    createdAt: '2026-11-27T09:28:00.000Z',
  }
}

export const SITE_LOGS_ENTRY_FACTS: HomepageFact[] = [
  {
    id: 'asked',
    icon: PaperPlaneTilt,
    title: () => m['site.logs.askedTitle'](),
    line: () => m['site.logs.askedLine'](),
  },
  {
    id: 'answered',
    icon: TrayArrowDown,
    title: () => m['site.logs.answeredTitle'](),
    line: () => m['site.logs.answeredLine'](),
  },
  {
    id: 'reason',
    icon: WarningCircle,
    title: () => m['site.logs.reasonTitle'](),
    line: () => m['site.logs.reasonLine'](),
  },
  {
    id: 'touched',
    icon: ArrowBendDownRight,
    title: () => m['site.logs.touchedTitle'](),
    line: () => m['site.logs.touchedLine'](),
  },
]

export const SITE_LOGS_STEPS: SiteStep[] = [
  {
    id: SITE_LOGS_FILTERS.KEY,
    icon: Key,
    title: () => m['site.logs.stepKeyTitle'](),
    line: () => m['site.logs.stepKeyLine'](),
  },
  {
    id: SITE_LOGS_FILTERS.OUTCOME,
    icon: Funnel,
    title: () => m['site.logs.stepOutcomeTitle'](),
    line: () => m['site.logs.stepOutcomeLine'](),
  },
  {
    id: SITE_LOGS_FILTERS.OBJECT,
    icon: Cube,
    title: () => m['site.logs.stepObjectTitle'](),
    line: () => m['site.logs.stepObjectLine'](),
  },
  {
    id: SITE_LOGS_FILTERS.TOOL,
    icon: Wrench,
    title: () => m['site.logs.stepToolTitle'](),
    line: () => m['site.logs.stepToolLine'](),
  },
]

export const SITE_LOGS_PROGRAM_FACTS: HomepageFact[] = [
  {
    id: 'export',
    icon: DownloadSimple,
    title: () => m['site.logs.exportTitle'](),
    line: () => m['site.logs.exportLine']({ count: homepageCount(DASHBOARD_EXPORT_MAX_ROWS) }),
  },
  {
    id: 'cli',
    icon: TerminalWindow,
    title: () => m['site.logs.cliTitle'](),
    line: () => m['site.logs.cliLine']({ command: logsList()?.command ?? '' }),
  },
  {
    id: 'mcp',
    icon: BRAND_ICONS.MCP,
    title: () => m['site.logs.mcpTitle'](),
    line: () => m['site.logs.mcpLine']({ tool: logsList()?.tool ?? '' }),
  },
  {
    id: 'assistant',
    icon: Sparkle,
    title: () => m['site.logs.assistantTitle'](),
    line: () => m['site.logs.assistantLine'](),
  },
]

export const SITE_LOGS_KEPT_FACTS: HomepageFact[] = [
  {
    id: 'key',
    icon: LockKey,
    title: () => m['site.logs.noKeyTitle'](),
    line: () => m['site.logs.noKeyLine'](),
  },
  {
    id: 'body',
    icon: Prohibit,
    title: () => m['site.logs.noBodyTitle'](),
    line: () => m['site.logs.noBodyLine'](),
  },
  {
    id: 'answer',
    icon: TrayArrowDown,
    title: () => m['site.logs.noAnswerTitle'](),
    line: () => m['site.logs.noAnswerLine'](),
  },
  {
    id: 'keys-only',
    icon: UserCircle,
    title: () => m['site.logs.keyOnlyTitle'](),
    line: () => m['site.logs.keyOnlyLine'](),
  },
]

export const SITE_LOGS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.logs.whichQ'](), a: m['site.logs.whichA']() },
  { q: m['site.logs.whyQ'](), a: m['site.logs.whyA']() },
  { q: m['site.logs.sentQ'](), a: m['site.logs.sentA']() },
  {
    q: m['site.logs.matchQ'](),
    a: m['site.logs.matchA']({ header: DASHBOARD_REQUEST_ID_HEADER }),
  },
  { q: m['site.logs.whoQ'](), a: m['site.logs.whoA']() },
  {
    q: m['site.logs.exportQ'](),
    a: m['site.logs.exportA']({ count: homepageCount(DASHBOARD_EXPORT_MAX_ROWS) }),
  },
]
