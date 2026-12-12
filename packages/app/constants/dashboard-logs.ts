import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { DashboardLogParams, DashboardLogTarget } from '@/types/interfaces/dashboard-logs'
import type { DashboardLogFilter } from '@/types/types/dashboard-logs'
import { DASHBOARD_HTTP_METHODS, DASHBOARD_OBJECTS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_LOGS_DESCRIPTION = (): string => m['dashboard.logs.description']()

export const DASHBOARD_LOGS_SEARCH_LABEL = (): string => m['dashboard.logs.searchLabel']()

export const DASHBOARD_LOGS_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.logs.searchPlaceholder']()

export const DASHBOARD_LOG_EYEBROW = (): string => m['dashboard.logs.logEyebrow']()

export const DASHBOARD_LOG_DESCRIPTION = (): string => m['dashboard.logs.logDescription']()

export const DASHBOARD_LOG_PARAMS: DashboardLogParams = {
  KEY: 'key',
  RESOURCE: 'resource',
}

export const DASHBOARD_LOG_TARGETS: Record<string, DashboardLogTarget> = {
  [DASHBOARD_OBJECTS.EMAIL]: {
    screen: DASHBOARD_SCREENS.EMAIL,
    label: () => m['dashboard.logs.logTargets.email.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.INBOUND_EMAIL]: {
    screen: DASHBOARD_SCREENS.RECEIVED_EMAIL,
    label: () => m['dashboard.logs.logTargets.inboundEmail.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.DOMAIN]: {
    screen: DASHBOARD_SCREENS.DOMAIN,
    label: () => m['dashboard.logs.logTargets.domain.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.AUDIENCE]: {
    screen: DASHBOARD_SCREENS.AUDIENCE,
    label: () => m['dashboard.logs.logTargets.audience.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.TEMPLATE]: {
    screen: DASHBOARD_SCREENS.TEMPLATE,
    label: () => m['dashboard.logs.logTargets.template.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.BROADCAST]: {
    screen: DASHBOARD_SCREENS.BROADCAST,
    label: () => m['dashboard.logs.logTargets.broadcast.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.AUTOMATION]: {
    screen: DASHBOARD_SCREENS.AUTOMATION,
    label: () => m['dashboard.logs.logTargets.automation.label'](),
    detail: true,
  },
  [DASHBOARD_OBJECTS.API_KEY]: {
    screen: DASHBOARD_SCREENS.API_KEYS,
    label: () => m['dashboard.logs.logTargets.apiKey.label'](),
    detail: false,
  },
  [DASHBOARD_OBJECTS.WEBHOOK]: {
    screen: DASHBOARD_SCREENS.WEBHOOKS,
    label: () => m['dashboard.logs.logTargets.webhook.label'](),
    detail: false,
  },
}

export const DASHBOARD_LOG_GONE_METHOD: string = DASHBOARD_HTTP_METHODS.DELETE

export const DASHBOARD_LOG_ALL_KEYS: string = 'All keys'

export const DASHBOARD_LOG_VIEW_LOGS = (): string => m['dashboard.logs.logViewLogs']()

export const DASHBOARD_LOG_EMAIL_LOGS = (): string => m['dashboard.logs.logEmailLogs']()

export const DASHBOARD_LOG_REASON_TITLE = (): string => m['dashboard.logs.logReasonTitle']()

export const DASHBOARD_LOG_REASON_NOTE = (): string => m['dashboard.logs.logReasonNote']()

export const DASHBOARD_LOG_ERRORS_LINK = (): string => m['dashboard.logs.logErrorsLink']()

export const DASHBOARD_LOG_OBJECT_LABEL = (): string => m['dashboard.logs.logObjectLabel']()

export const DASHBOARD_LOG_OBJECT_CLEAR = (): string => m['dashboard.logs.logObjectClear']()

export const dashboardLogsHref = (filter: DashboardLogFilter): string => {
  const query = new URLSearchParams(filter).toString()
  const list = dashboardPath(DASHBOARD_SCREENS.LOGS)
  return query ? `${list}?${query}` : list
}

export const dashboardLogTargetHref = (object: string, id: string): string | null => {
  const target = DASHBOARD_LOG_TARGETS[object]
  if (!target) return null
  return target.detail ? dashboardPath(target.screen, id) : dashboardPath(target.screen)
}
