import type {
  DashboardCreateField,
  DashboardStatusLook,
  DashboardSuppressed,
} from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DashboardSuppressionReason } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_SUPPRESSION_REASONS } from '@repo/api/constants/dashboard-sets'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'
import { EnvelopeSimple, MagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export const DASHBOARD_SUPPRESSED_OFF = (): DataTableSlot => ({
  icon: EnvelopeSimple,
  title: m['dashboard.lists.suppressedOff.title'](),
  description: m['dashboard.lists.suppressedOff.description'](),
})

export const DASHBOARD_SUPPRESSED_PARTLY = (): DataTableSlot => ({
  icon: MagnifyingGlass,
  title: m['dashboard.lists.suppressedPartly.title'](),
  description: m['dashboard.lists.suppressedPartly.description'](),
})

export const DASHBOARD_SUPPRESSION_LOOKS = (): Record<
  DashboardSuppressionReason,
  DashboardStatusLook
> => ({
  [DASHBOARD_SUPPRESSION_REASONS.BOUNCE]: {
    label: m['dashboard.lists.suppressionLooks.bounce.label'](),
    badge: 'danger',
  },
  [DASHBOARD_SUPPRESSION_REASONS.COMPLAINT]: {
    label: m['dashboard.lists.suppressionLooks.complaint.label'](),
    badge: 'danger',
  },
  [DASHBOARD_SUPPRESSION_REASONS.MANUAL]: {
    label: m['dashboard.lists.suppressionLooks.manual.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_SUPPRESSED_COLUMNS = (): DataColumn<DashboardSuppressed>[] => [
  {
    id: 'email',
    header: m['dashboard.lists.suppressedColumns.email.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.email,
  },
  {
    id: 'reason',
    header: m['dashboard.lists.suppressedColumns.reason.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_SUPPRESSION_LOOKS()[row.reason].badge}>
        {DASHBOARD_SUPPRESSION_LOOKS()[row.reason].label}
      </Badge>
    ),
  },
  {
    id: 'detail',
    header: m['dashboard.lists.suppressedColumns.detail.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.detail,
  },
  {
    id: 'added',
    header: m['dashboard.lists.suppressedColumns.added.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    stacked: (row) => row.added,
    cell: (row) => row.added,
  },
]

export const DASHBOARD_SUPPRESSION_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.suppressionFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
    label: m['dashboard.lists.suppressionFilters.bounce.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
    label: m['dashboard.lists.suppressionFilters.complaint.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
    label: m['dashboard.lists.suppressionFilters.manual.label'](),
    description: '',
  },
]

export const DASHBOARD_SUPPRESSION_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'email',
    label: m['dashboard.lists.suppressionFields.email.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.suppressionFields.email.placeholder'](),
    required: true,
  },
]
