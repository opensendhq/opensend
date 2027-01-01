import type {
  DashboardSettingsUsageFigure,
  DashboardSettingsUsageMeter,
  DashboardSettingsUsageSender,
} from '@/types/interfaces/dashboard-settings'
import type { DesignSystemMetricsView } from '@/types/interfaces/design-system-metrics'
import type { RankedRow, StackRow, StackSeries } from '@repo/ui/types/types/analytics'
import type { ColumnPoint } from '@repo/ui/types/interfaces/analytics'
import type { PageSize } from '@repo/ui/types/types/lib'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

export interface DashboardSearchState {
  query: string
  setQuery: (query: string) => void
  search: string | undefined
}

export interface DashboardLivePaces {
  FAST: number
  STEADY: number
  SLOW: number
}

export interface DashboardListWindow {
  limit: PageSize
  offset: number
}

export interface DashboardListState extends DashboardSearchState {
  page: number
  setPage: (page: number) => void
  pageSize: PageSize
  setPageSize: (size: PageSize) => void
  window: DashboardListWindow
  first: <Value>(set: (value: Value) => void) => (value: Value) => void
}

export interface DashboardPagerProps {
  list: DashboardListState
  total: number | undefined
  failed: boolean
  noun: string
}

export interface DashboardSignedOutProps {
  to: string
}

export interface DashboardCountBadgeProps {
  count: number | undefined
  failed: boolean
  one: string
  many: string
}

export interface DashboardMissingProps {
  eyebrow: string
  description: string
  backHref: string
  onRetry?: () => void
}

export interface DashboardRowAction {
  id: string
  label: string
  icon: Icon
  keys?: string
  destructive?: boolean
  reason?: string
  onSelect: () => void
}

export interface DashboardRowMenuProps {
  label: string
  actions: DashboardRowAction[]
}

export interface DashboardItemActionProps {
  onDone: () => void
}

export interface DashboardRunCancelProps {
  automationId: string
  onDone: () => void
}

export interface DashboardItemAction {
  run: (id: string) => void
  busy: boolean
}

export interface DashboardRemoveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  actionLabel: string
  cancelLabel?: string
  confirmWord?: string
  busy: boolean
  onConfirm: () => void
  'data-demo'?: string
}

export interface DashboardApiKeyEnrollFieldsProps {
  name: string
  token: string
  problem: string
  onName: (name: string) => void
  onToken: (token: string) => void
}

export interface DashboardApiKeyEnrollProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DashboardSecretDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  frameTitle: string
  title: string
  description: string
  name: string
  value: string
  notice: string
}

export interface DashboardMetricsView extends DesignSystemMetricsView {
  weekdays: StackRow[]
  weekdaySeries: StackSeries[]
  ranked: RankedRow[]
}

export interface DashboardPeriod {
  start: string
  last: string
  label: string
  renewal: string
  days: number
  day: number
}

export interface DashboardUsageGroupView {
  id: string
  title: string
  description: string
  meters: DashboardSettingsUsageMeter[]
}

export interface DashboardUsageGroupsProps {
  groups: DashboardUsageGroupView[]
}

export interface DashboardUsageView {
  figures: DashboardSettingsUsageFigure[]
  notice: string | null
  groups: DashboardUsageGroupView[]
  columns: ColumnPoint[]
  sent: number
  senders: DashboardSettingsUsageSender[]
}

export interface DashboardProfileEmailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  current: string
  secondStep: boolean
  fresh: boolean
}
