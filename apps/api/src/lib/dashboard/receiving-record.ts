import { DASHBOARD_INBOX_MX_HOSTS } from '#api/constants/dashboard-inboxes'
import { DASHBOARD_DOMAIN_RECORD_TYPES } from '#api/constants/dashboard-sets'
import type {
  DashboardNamedRecord,
  DashboardRecordedDomain,
} from '#api/types/interfaces/dashboard-inboxes'

export const receivingRecordOf = <Record extends DashboardNamedRecord>(
  domain: DashboardRecordedDomain<Record> | null,
): Record | null =>
  domain?.records.find(
    ({ type, host }) =>
      type === DASHBOARD_DOMAIN_RECORD_TYPES.MX &&
      (host === domain.name || DASHBOARD_INBOX_MX_HOSTS.includes(host)),
  ) ?? null
