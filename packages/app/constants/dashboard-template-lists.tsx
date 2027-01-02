import type { DashboardStatusLook, DashboardTemplate } from '@/types/interfaces/dashboard-lists'
import type { DashboardTemplateStatus } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { EMAIL_THUMB_LAYOUTS } from '@repo/ui/constants/email-thumb'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export const DASHBOARD_TEMPLATE_LOOKS = (): Record<
  DashboardTemplateStatus,
  DashboardStatusLook
> => ({
  [DASHBOARD_TEMPLATE_STATUSES.DRAFT]: {
    label: m['dashboard.lists.templateLooks.draft.label'](),
    badge: 'neutral',
  },
  [DASHBOARD_TEMPLATE_STATUSES.PUBLISHED]: {
    label: m['dashboard.lists.templateLooks.published.label'](),
    badge: 'success',
  },
})

export const DESIGN_SYSTEM_THUMB_CARD_SAMPLES = (): DashboardTemplate[] => [
  {
    id: 'tpl_06',
    name: m['dashboard.lists.designSystemThumbCardSamples.tpl06.name'](),
    alias: 'welcome-email',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.START,
    html: '',
    updated: m['dashboard.lists.designSystemThumbCardSamples.tpl06.updated'](),
  },
  {
    id: 'tpl_05',
    name: m['dashboard.lists.designSystemThumbCardSamples.tpl05.name'](),
    alias: 'password-reset',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.CENTER,
    html: '',
    updated: m['dashboard.lists.designSystemThumbCardSamples.tpl05.updated'](),
  },
  {
    id: 'tpl_04',
    name: m['dashboard.lists.designSystemThumbCardSamples.tpl04.name'](),
    alias: 'monthly-receipt',
    status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    layout: EMAIL_THUMB_LAYOUTS.SPLIT,
    html: '',
    updated: m['dashboard.lists.designSystemThumbCardSamples.tpl04.updated'](),
  },
]

export const DASHBOARD_TEMPLATE_COLUMNS = (): DataColumn<DashboardTemplate>[] => [
  {
    id: 'name',
    header: m['dashboard.lists.templateColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'alias',
    header: m['dashboard.lists.templateColumns.alias.header'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.alias,
  },
  {
    id: 'status',
    header: m['dashboard.lists.templateColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_TEMPLATE_LOOKS()[row.status].badge}>
        {DASHBOARD_TEMPLATE_LOOKS()[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'updated',
    header: m['dashboard.lists.templateColumns.updated.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.updated,
    cell: (row) => row.updated,
  },
]

export const DASHBOARD_TEMPLATE_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.templateStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_TEMPLATE_STATUSES.DRAFT,
    label: m['dashboard.lists.templateStatusFilters.draft.label'](),
    description: '',
  },
  {
    value: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
    label: m['dashboard.lists.templateStatusFilters.published.label'](),
    description: '',
  },
]
