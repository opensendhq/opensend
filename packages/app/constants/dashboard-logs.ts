import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { DashboardLogParams, DashboardLogTarget } from '@/types/interfaces/dashboard-logs'
import type { DashboardLogFilter } from '@/types/types/dashboard-logs'
import { DASHBOARD_HTTP_METHODS, DASHBOARD_OBJECTS } from '@repo/api/constants/dashboard-sets'

export const DASHBOARD_LOGS_DESCRIPTION: string = 'Every API request from your keys.'

export const DASHBOARD_LOGS_SEARCH_LABEL: string = 'Search logs'

export const DASHBOARD_LOGS_SEARCH_PLACEHOLDER: string = 'Search by path or tool'

export const DASHBOARD_LOG_EYEBROW: string = 'Log'

export const DASHBOARD_LOG_DESCRIPTION: string = 'What one request asked and got back.'

export const DASHBOARD_LOG_PARAMS: DashboardLogParams = {
  KEY: 'key',
  RESOURCE: 'resource',
}

export const DASHBOARD_LOG_TARGETS: Record<string, DashboardLogTarget> = {
  [DASHBOARD_OBJECTS.EMAIL]: { screen: DASHBOARD_SCREENS.EMAIL, label: 'Open email', detail: true },
  [DASHBOARD_OBJECTS.INBOUND_EMAIL]: {
    screen: DASHBOARD_SCREENS.RECEIVED_EMAIL,
    label: 'Open email',
    detail: true,
  },
  [DASHBOARD_OBJECTS.DOMAIN]: {
    screen: DASHBOARD_SCREENS.DOMAIN,
    label: 'Open domain',
    detail: true,
  },
  [DASHBOARD_OBJECTS.AUDIENCE]: {
    screen: DASHBOARD_SCREENS.AUDIENCE,
    label: 'Open audience',
    detail: true,
  },
  [DASHBOARD_OBJECTS.TEMPLATE]: {
    screen: DASHBOARD_SCREENS.TEMPLATE,
    label: 'Open template',
    detail: true,
  },
  [DASHBOARD_OBJECTS.BROADCAST]: {
    screen: DASHBOARD_SCREENS.BROADCAST,
    label: 'Open broadcast',
    detail: true,
  },
  [DASHBOARD_OBJECTS.AUTOMATION]: {
    screen: DASHBOARD_SCREENS.AUTOMATION,
    label: 'Open automation',
    detail: true,
  },
  [DASHBOARD_OBJECTS.API_KEY]: {
    screen: DASHBOARD_SCREENS.API_KEYS,
    label: 'Open API keys',
    detail: false,
  },
  [DASHBOARD_OBJECTS.WEBHOOK]: {
    screen: DASHBOARD_SCREENS.WEBHOOKS,
    label: 'Open webhooks',
    detail: false,
  },
}

export const DASHBOARD_LOG_GONE_METHOD: string = DASHBOARD_HTTP_METHODS.DELETE

export const DASHBOARD_LOG_ALL_KEYS: string = 'All keys'

export const DASHBOARD_LOG_VIEW_LOGS: string = 'View logs'

export const DASHBOARD_LOG_EMAIL_LOGS: string = 'View API logs'

export const DASHBOARD_LOG_REASON_TITLE: string = 'Why it failed'

export const DASHBOARD_LOG_REASON_NOTE: string = 'What the API answered.'

export const DASHBOARD_LOG_ERRORS_LINK: string = 'Error reference'

export const DASHBOARD_LOG_OBJECT_LABEL: string = 'Object'

export const DASHBOARD_LOG_OBJECT_CLEAR: string = 'Show every object'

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
