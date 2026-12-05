import {
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_IMPORT_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import type {
  DashboardImportResource,
  DashboardImportStatus,
} from '@repo/api/types/types/dashboard-sets'
import type { DashboardSettingsBadgeDetail } from '@/types/interfaces/dashboard-settings'
import type { DashboardApiImportCount } from '@/types/types/dashboard-api'

export const DASHBOARD_IMPORT_LABELS: Record<DashboardImportResource, string> = {
  [DASHBOARD_IMPORT_RESOURCES.DOMAINS]: 'Domains',
  [DASHBOARD_IMPORT_RESOURCES.SUPPRESSIONS]: 'Suppression list',
  [DASHBOARD_IMPORT_RESOURCES.AUDIENCES]: 'Segments',
  [DASHBOARD_IMPORT_RESOURCES.CONTACTS]: 'Contacts',
  [DASHBOARD_IMPORT_RESOURCES.TEMPLATES]: 'Templates',
  [DASHBOARD_IMPORT_RESOURCES.BROADCASTS]: 'Broadcasts',
  [DASHBOARD_IMPORT_RESOURCES.WEBHOOKS]: 'Webhooks',
  [DASHBOARD_IMPORT_RESOURCES.API_KEYS]: 'API keys',
  [DASHBOARD_IMPORT_RESOURCES.TOPICS]: 'Topics',
  [DASHBOARD_IMPORT_RESOURCES.CONTACT_PROPERTIES]: 'Contact properties',
  [DASHBOARD_IMPORT_RESOURCES.AUTOMATIONS]: 'Automations',
  [DASHBOARD_IMPORT_RESOURCES.EVENTS]: 'Events',
}

export const DASHBOARD_IMPORT_WAITING: string = 'Waiting'

export const DASHBOARD_IMPORT_NOTHING: string = 'Nothing brought over'

export const DASHBOARD_IMPORT_STATUS_DETAILS: Record<
  DashboardImportStatus,
  DashboardSettingsBadgeDetail
> = {
  [DASHBOARD_IMPORT_STATUSES.QUEUED]: { label: DASHBOARD_IMPORT_WAITING, variant: 'outlineMuted' },
  [DASHBOARD_IMPORT_STATUSES.RUNNING]: { label: 'Running', variant: 'outlineWarn' },
  [DASHBOARD_IMPORT_STATUSES.COMPLETED]: { label: 'Done', variant: 'outlineGood' },
  [DASHBOARD_IMPORT_STATUSES.FAILED]: { label: 'Failed', variant: 'outlineBad' },
  [DASHBOARD_IMPORT_STATUSES.CANCELED]: { label: 'Canceled', variant: 'outlineMuted' },
}

export const DASHBOARD_IMPORT_ACTIVE: readonly DashboardImportStatus[] = [
  DASHBOARD_IMPORT_STATUSES.QUEUED,
  DASHBOARD_IMPORT_STATUSES.RUNNING,
]

export const DASHBOARD_IMPORT_POLL_MS: number = 2_000

export const DASHBOARD_IMPORT_LIST_LIMIT: number = 10

export const DASHBOARD_IMPORT_KEY_HINT: string =
  'A key with full access. It is used to read, kept sealed while the import runs and wiped when it ends.'

export const DASHBOARD_IMPORT_KEY_PROBLEM: string =
  'A Resend key starts with re_. Copy the whole key, with nothing around it.'

export const dashboardImportFound = (count: number, more: boolean): string =>
  count === 0 ? 'None' : `${count}${more ? ' or more' : ''}`

export const dashboardImportCounts = (count: DashboardApiImportCount): string =>
  count.found === 0
    ? DASHBOARD_IMPORT_NOTHING
    : [
        `${count.found} found`,
        ...(count.created > 0 ? [`${count.created} made`] : []),
        ...(count.reused > 0 ? [`${count.reused} already here`] : []),
        ...(count.skipped > 0 ? [`${count.skipped} left out`] : []),
      ].join(', ')

export const dashboardImportNote = (label: string, name: string, reason: string): string =>
  name === label ? reason : `${name}: ${reason}`

export const dashboardImportTotal = (report: readonly DashboardApiImportCount[]): string => {
  const made = report.reduce((sum, count) => sum + count.created, 0)
  const left = report.reduce((sum, count) => sum + count.skipped, 0)
  return `${made} made, ${left} left out`
}
