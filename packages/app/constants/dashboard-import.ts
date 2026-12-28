import type {
  DashboardImportResource,
  DashboardImportStatus,
} from '@repo/api/types/types/dashboard-sets'
import {
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_IMPORT_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import type { DashboardSettingsBadgeDetail } from '@/types/interfaces/dashboard-settings'
import type { DashboardApiImportCount } from '@/types/types/dashboard-api'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_IMPORT_LABELS: Record<DashboardImportResource, () => string> = {
  [DASHBOARD_IMPORT_RESOURCES.DOMAINS]: () => m['dashboard.import.labels.domains'](),
  [DASHBOARD_IMPORT_RESOURCES.INBOXES]: () => m['dashboard.import.labels.inboxes'](),
  [DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS]: () => m['dashboard.import.labels.suppressions'](),
  [DASHBOARD_IMPORT_RESOURCES.AUDIENCES]: () => m['dashboard.import.labels.audiences'](),
  [DASHBOARD_IMPORT_RESOURCES.CONTACTS]: () => m['dashboard.import.labels.contacts'](),
  [DASHBOARD_IMPORT_RESOURCES.TEMPLATES]: () => m['dashboard.import.labels.templates'](),
  [DASHBOARD_IMPORT_RESOURCES.BROADCASTS]: () => m['dashboard.import.labels.broadcasts'](),
  [DASHBOARD_IMPORT_RESOURCES.WEBHOOKS]: () => m['dashboard.import.labels.webhooks'](),
  [DASHBOARD_IMPORT_RESOURCES.API_KEYS]: () => m['dashboard.import.labels.apiKeys'](),
  [DASHBOARD_IMPORT_RESOURCES.TOPICS]: () => m['dashboard.import.labels.topics'](),
  [DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES]: () =>
    m['dashboard.import.labels.contactProperties'](),
  [DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS]: () => m['dashboard.import.labels.automations'](),
  [DASHBOARD_IMPORT_RESOURCES.EVENTS]: () => m['dashboard.import.labels.events'](),
}

export const DASHBOARD_IMPORT_TITLE = (): string => m['dashboard.import.title']()

export const DASHBOARD_IMPORT_DESCRIPTION = (): string => m['dashboard.import.description']()

export const DASHBOARD_IMPORT_KEY_LABEL = (): string => m['dashboard.import.keyLabel']()

export const DASHBOARD_IMPORT_KEY_PLACEHOLDER = (): string => m['dashboard.import.keyPlaceholder']()

export const DASHBOARD_IMPORT_LOOK = (): string => m['dashboard.import.look']()

export const DASHBOARD_IMPORT_LOOK_AGAIN = (): string => m['dashboard.import.lookAgain']()

export const DASHBOARD_IMPORT_READY_LABEL = (): string => m['dashboard.import.readyLabel']()

export const DASHBOARD_IMPORT_READY_VALUE = (): string => m['dashboard.import.readyValue']()

export const DASHBOARD_IMPORT_START = (): string => m['dashboard.import.start']()

export const DASHBOARD_IMPORT_EARLIER_TITLE = (): string => m['dashboard.import.earlierTitle']()

export const DASHBOARD_IMPORT_EARLIER_DESCRIPTION = (): string =>
  m['dashboard.import.earlierDescription']()

export const DASHBOARD_IMPORT_WAITING = (): string => m['dashboard.import.waiting']()

export const DASHBOARD_IMPORT_NOTHING = (): string => m['dashboard.import.nothing']()

export const DASHBOARD_IMPORT_STATUS_DETAILS: Record<
  DashboardImportStatus,
  DashboardSettingsBadgeDetail
> = {
  [DASHBOARD_IMPORT_STATUSES.QUEUED]: { label: DASHBOARD_IMPORT_WAITING, variant: 'outlineMuted' },
  [DASHBOARD_IMPORT_STATUSES.RUNNING]: {
    label: () => m['dashboard.import.statusDetails.running.label'](),
    variant: 'outlineWarn',
  },
  [DASHBOARD_IMPORT_STATUSES.COMPLETED]: {
    label: () => m['dashboard.import.statusDetails.completed.label'](),
    variant: 'outlineGood',
  },
  [DASHBOARD_IMPORT_STATUSES.FAILED]: {
    label: () => m['dashboard.import.statusDetails.failed.label'](),
    variant: 'outlineBad',
  },
  [DASHBOARD_IMPORT_STATUSES.CANCELED]: {
    label: () => m['dashboard.import.statusDetails.canceled.label'](),
    variant: 'outlineMuted',
  },
}

export const DASHBOARD_IMPORT_ACTIVE: readonly DashboardImportStatus[] = [
  DASHBOARD_IMPORT_STATUSES.QUEUED,
  DASHBOARD_IMPORT_STATUSES.RUNNING,
]

export const DASHBOARD_IMPORT_POLL_MS: number = 2_000

export const DASHBOARD_IMPORT_KEY_HINT = (): string => m['dashboard.import.keyHint']()

export const DASHBOARD_IMPORT_KEY_PROBLEM = (): string => m['dashboard.import.keyProblem']()

export const dashboardImportFound = (count: number, more: boolean): string =>
  count === 0
    ? m['dashboard.import.found']()
    : more
      ? m['dashboard.import.found2']({ count })
      : `${count}`

export const dashboardImportCounts = (count: DashboardApiImportCount): string =>
  count.found === 0
    ? DASHBOARD_IMPORT_NOTHING()
    : [
        m['dashboard.import.counts']({ found: count.found }),
        ...(count.created > 0 ? [m['dashboard.import.counts2']({ created: count.created })] : []),
        ...(count.reused > 0 ? [m['dashboard.import.counts3']({ reused: count.reused })] : []),
        ...(count.skipped > 0 ? [m['dashboard.import.counts4']({ skipped: count.skipped })] : []),
      ].join(', ')

export const dashboardImportNote = (label: string, name: string, reason: string): string =>
  name === label ? reason : `${name}: ${reason}`

export const dashboardImportTotal = (report: readonly DashboardApiImportCount[]): string => {
  const made = report.reduce((sum, count) => sum + count.created, 0)
  const left = report.reduce((sum, count) => sum + count.skipped, 0)
  return m['dashboard.import.total']({ made, left })
}
