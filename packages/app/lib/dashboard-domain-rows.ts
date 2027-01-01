import type {
  DashboardApiDomain,
  DashboardApiDomainEvent,
  DashboardApiDomainRecord,
} from '@/types/types/dashboard-api'
import type { DashboardApiDomainPublish } from '@/types/types/dashboard-dns'
import { DASHBOARD_DOMAIN_LOOKS, DASHBOARD_REGION_LABELS } from '@/constants/dashboard-live'
import type { DashboardDomainItem, DashboardRecord } from '@/types/interfaces/dashboard'
import type { DashboardServerWay } from '@/types/interfaces/dashboard-server'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_DNS_EVENT_TITLES } from '@repo/api/constants/dashboard-dns'
import { DASHBOARD_DOMAIN_REFUSED_TITLE } from '@repo/api/constants/dashboard-domain-looks'
import { receivingRecordOf } from '@repo/api/receiving-record'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { TimelineTone } from '@repo/ui/types/types/shell'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { dashboardDay } from '@/lib/dashboard-format'

export const domainReceives = (domain: DashboardApiDomain): boolean =>
  receivingRecordOf(domain)?.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED

export const domainRowOf = (domain: DashboardApiDomain): DashboardDomainItem => ({
  id: domain.id,
  name: domain.name,
  status: DASHBOARD_DOMAIN_LOOKS()[domain.status].badge,
  statusLabel: DASHBOARD_DOMAIN_LOOKS()[domain.status].label,
  region: DASHBOARD_REGION_LABELS[domain.region]?.(),
  created: dashboardDay(domain.createdAt),
  receives: domainReceives(domain),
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

export const publishStuck = ({ conflicts, failures }: DashboardApiDomainPublish): boolean =>
  conflicts.length + failures.length > 0

export const domainReasonOf = (
  way: DashboardServerWay | null,
  events: readonly DashboardApiDomainEvent[] | undefined,
): string =>
  way === null
    ? ''
    : (events?.findLast(({ title }) => !DASHBOARD_DNS_EVENT_TITLES.includes(title))?.detail ?? '')

const domainToneOf = ({ status, title }: DashboardApiDomainEvent): TimelineTone => {
  if (title === DASHBOARD_DOMAIN_REFUSED_TITLE) return TIMELINE_TONES.WARNING
  if (status === DASHBOARD_DOMAIN_STATUSES.VERIFIED) return TIMELINE_TONES.SUCCESS
  return status === DASHBOARD_DOMAIN_STATUSES.FAILED
    ? TIMELINE_TONES.DANGER
    : TIMELINE_TONES.NEUTRAL
}

export const domainEventOf = (event: DashboardApiDomainEvent): TimelineItem => ({
  id: event.id,
  title: event.title,
  time: dashboardDay(event.at),
  tone: domainToneOf(event),
  description: event.detail || undefined,
})
