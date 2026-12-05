import { DASHBOARD_AUTOMATION_STARTER_OPTIONS } from '@/constants/dashboard-automation-starters'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import { DASHBOARD_AUTOMATION_LOOKS } from '@/constants/dashboard-live'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { Warning } from '@phosphor-icons/react'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DASHBOARD_AUTOMATIONS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  { value: DASHBOARD_AUTOMATION_STATUSES.ACTIVE, label: 'Active', description: '' },
  { value: DASHBOARD_AUTOMATION_STATUSES.PAUSED, label: 'Paused', description: '' },
  { value: DASHBOARD_AUTOMATION_STATUSES.DRAFT, label: 'Draft', description: '' },
]

export const DASHBOARD_AUTOMATIONS_COLUMNS: DataColumn<DashboardAutomationItem>[] = [
  {
    id: 'name',
    header: 'Automation',
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[360px]',
    cell: (row) => (
      <>
        {row.name}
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
    header: 'Starts when',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.XL2,
    cell: (row) => row.trigger,
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Hint label={row.stopped || undefined}>
        <Badge
          variant={DASHBOARD_AUTOMATION_LOOKS[row.status].badge}
          className={row.stopped ? 'relative z-[1] gap-1' : undefined}
          tabIndex={row.stopped ? 0 : undefined}
        >
          {row.stopped ? <Warning aria-hidden className="size-3" /> : null}
          {DASHBOARD_AUTOMATION_LOOKS[row.status].label}
        </Badge>
      </Hint>
    ),
  },
  {
    id: 'active',
    header: 'In flow',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.active.toLocaleString(),
  },
  {
    id: 'entered',
    header: 'Entered',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL3,
    cell: (row) => row.entered.toLocaleString(),
  },
  {
    id: 'sent',
    header: 'Sent',
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.sent.toLocaleString(),
  },
  {
    id: 'last-run',
    header: 'Last run',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.XL4,
    cell: (row) => row.lastRun,
  },
]

export const DASHBOARD_AUTOMATIONS_NAME_FIELD: string = 'name'

export const DASHBOARD_AUTOMATIONS_STARTER_FIELD: string = 'starter'

export const DASHBOARD_AUTOMATIONS_FIELDS: DashboardCreateField[] = [
  {
    id: DASHBOARD_AUTOMATIONS_NAME_FIELD,
    label: 'Name',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'Welcome series',
  },
  {
    id: DASHBOARD_AUTOMATIONS_STARTER_FIELD,
    label: 'Start from',
    kind: DASHBOARD_FIELD_KINDS.SELECT,
    options: DASHBOARD_AUTOMATION_STARTER_OPTIONS,
  },
]

export const DASHBOARD_AUTOMATIONS_DRAFT_HINT: string = 'Publish it to switch it on.'

export const DASHBOARD_AUTOMATIONS_RUNNING_HEADER: string = 'Running'

export const DASHBOARD_AUTOMATIONS_STOPPED_FALLBACK: string = 'Something it needs stopped working.'
