import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DASHBOARD_REGIONS } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_REGION_LABELS } from '@/constants/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'

export const DASHBOARD_DOMAIN_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.domainStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: 'verified',
    label: m['dashboard.lists.domainStatusFilters.verified.label'](),
    description: '',
  },
  {
    value: 'pending',
    label: m['dashboard.lists.domainStatusFilters.pending.label'](),
    description: '',
  },
  {
    value: 'failed',
    label: m['dashboard.lists.domainStatusFilters.failed.label'](),
    description: '',
  },
]

export const DASHBOARD_REGION_COLUMN: string = 'region'

export const DASHBOARD_REGION_OPTIONS: DesignSystemOption[] = valuesOf(DASHBOARD_REGIONS).map(
  (region) => ({ value: region, label: DASHBOARD_REGION_LABELS[region]?.(), description: '' }),
)

export const DASHBOARD_REGION_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.regionFilters.0.label'](),
    description: '',
  },
  ...DASHBOARD_REGION_OPTIONS,
]

export const DASHBOARD_DOMAIN_NAME_FIELD = (): DashboardCreateField => ({
  id: 'domain',
  label: m['dashboard.lists.domainFields.domain.label'](),
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: 'mail.example.com',
  required: true,
})

export const DASHBOARD_DOMAIN_FIELDS = (): DashboardCreateField[] => [
  DASHBOARD_DOMAIN_NAME_FIELD(),
  {
    id: 'region',
    label: m['dashboard.lists.domainFields.region.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_REGION_OPTIONS,
  },
]
