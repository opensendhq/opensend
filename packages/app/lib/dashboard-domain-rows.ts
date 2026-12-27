import type {
  DashboardApiDomain,
  DashboardApiDomainEvent,
  DashboardApiDomainRecord,
} from '@/types/types/dashboard-api'
import { DASHBOARD_DOMAIN_LOOKS, DASHBOARD_REGION_LABELS } from '@/constants/dashboard-live'
import type { DashboardDomainItem, DashboardRecord } from '@/types/interfaces/dashboard'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { dashboardDay } from '@/lib/dashboard-format'

export const domainRowOf = (domain: DashboardApiDomain): DashboardDomainItem => ({
  id: domain.id,
  name: domain.name,
  status: DASHBOARD_DOMAIN_LOOKS()[domain.status].badge,
  statusLabel: DASHBOARD_DOMAIN_LOOKS()[domain.status].label,
  region: DASHBOARD_REGION_LABELS[domain.region]?.(),
  created: dashboardDay(domain.createdAt),
})

export const recordRowOf = (record: DashboardApiDomainRecord): DashboardRecord => ({
  id: record.id,
  type: record.type,
  host: record.host,
  value: record.value,
  priority: record.priority === null ? '' : String(record.priority),
  ttl: record.ttl,
  status: DASHBOARD_DOMAIN_LOOKS()[record.status].badge,
  statusLabel: DASHBOARD_DOMAIN_LOOKS()[record.status].label,
})

export const domainEventOf = (event: DashboardApiDomainEvent): TimelineItem => ({
  id: event.id,
  title: event.title,
  time: dashboardDay(event.at),
  tone:
    event.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED
      ? TIMELINE_TONES.SUCCESS
      : event.status === DASHBOARD_DOMAIN_STATUSES.FAILED
        ? TIMELINE_TONES.DANGER
        : TIMELINE_TONES.NEUTRAL,
  description: event.detail || undefined,
})
