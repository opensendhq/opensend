import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_AUTOMATION_STARTER_OPTIONS } from '@/constants/dashboard-automation-starters'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import { dashboardAutomationLook } from '@/constants/dashboard-automation-looks'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'
import { Warning } from '@phosphor-icons/react'

export const DASHBOARD_AUTOMATIONS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.automations.filters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    label: m['dashboard.automations.filters.active.label'](),
    description: '',
  },
  {
    value: DASHBOARD_AUTOMATION_STATUSES.PAUSED,
    label: m['dashboard.automations.filters.paused.label'](),
    description: '',
  },
  {
    value: DASHBOARD_AUTOMATION_STATUSES.DRAFT,
    label: m['dashboard.automations.filters.draft.label'](),
    description: '',
  },
]

export const DASHBOARD_AUTOMATIONS_COLUMNS = (): DataColumn<DashboardAutomationItem>[] => [
  {
    id: 'name',
    header: m['dashboard.automations.columns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[360px]',
    cell: (row) => (
      <>
        {row.name}{' '}
        {row.description ? (
          <span className="text-muted-foreground block w-0 min-w-full truncate text-xs font-normal">
            {row.description}
          </span>
        ) : null}
      </>
    ),
  },
  {
    id: 'trigger',
    header: m['dashboard.automations.columns.trigger.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL2,
    cell: (row) => row.trigger,
  },
  {
    id: 'status',
    header: m['dashboard.automations.columns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Hint label={row.stopped || undefined}>
        <Badge
          variant={dashboardAutomationLook(row.status, row.waiting).badge}
          className={row.stopped ? 'relative z-[1] gap-1' : undefined}
          tabIndex={row.stopped ? 0 : undefined}
        >
          {row.stopped ? <Warning aria-hidden className="size-3" /> : null}
          {dashboardAutomationLook(row.status, row.waiting).label}
        </Badge>
      </Hint>
    ),
  },
  {
    id: 'active',
    header: m['dashboard.automations.columns.active.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.active.toLocaleString(getLocale()),
  },
  {
    id: 'entered',
    header: m['dashboard.automations.columns.entered.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL3,
    cell: (row) => row.entered.toLocaleString(getLocale()),
  },
  {
    id: 'sent',
    header: m['dashboard.automations.columns.sent.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.sent.toLocaleString(getLocale()),
  },
  {
    id: 'last-run',
    header: m['dashboard.automations.columns.lastRun.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.lastRun,
  },
]

export const DASHBOARD_AUTOMATIONS_NAME_FIELD: string = 'name'

export const DASHBOARD_AUTOMATIONS_STARTER_FIELD: string = 'starter'

export const DASHBOARD_AUTOMATIONS_FIELDS = (): DashboardCreateField[] => [
  {
    id: DASHBOARD_AUTOMATIONS_NAME_FIELD,
    label: m['dashboard.automations.fields.automationsNameField.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.automations.fields.automationsNameField.placeholder'](),
  },
  {
    id: DASHBOARD_AUTOMATIONS_STARTER_FIELD,
    label: m['dashboard.automations.fields.automationsStarterField.label'](),
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_AUTOMATION_STARTER_OPTIONS(),
  },
]

export const DASHBOARD_AUTOMATIONS_DRAFT_HINT = (): string => m['dashboard.automations.draftHint']()

export const DASHBOARD_AUTOMATIONS_RUNNING_HEADER: string = 'Running'

export const DASHBOARD_AUTOMATIONS_STOPPED_FALLBACK = (): string =>
  m['dashboard.automations.stoppedFallback']()
