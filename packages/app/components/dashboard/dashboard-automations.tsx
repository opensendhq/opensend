import {
  DASHBOARD_AUTOMATIONS_COLUMNS,
  DASHBOARD_AUTOMATIONS_FIELDS,
  DASHBOARD_AUTOMATIONS_FILTERS,
  DASHBOARD_AUTOMATIONS_NAME_FIELD,
  DASHBOARD_AUTOMATIONS_RUNNING_HEADER,
  DASHBOARD_AUTOMATIONS_STARTER_FIELD,
} from '@/constants/dashboard-automations'
import {
  DASHBOARD_AUTOMATIONS_VIEWS,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { DashboardAutomationsRunning } from '@/components/dashboard/dashboard-automations-running'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { dashboardAutomationStarter } from '@/constants/dashboard-automation-starters'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import {
  DATA_CELL_KINDS,
  DATA_COLUMN_ALIGNS,
  DATA_HIDE_BELOWS,
  SEARCH_TOOLBAR_CLASS,
  SEGMENTED_TABS_SIZES,
} from '@repo/ui/constants/ui'
import { automationRowOf, dashboardFilterOf } from '@/lib/dashboard-rows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { SegmentedLinks } from '@repo/ui/components/segmented-links'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { DataTable } from '@repo/ui/components/data-table'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { valuesOf } from '@repo/api/constants/sets'
import { Copy, Trash } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useEffect, useState } from 'react'

export function DashboardAutomations() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useState(DASHBOARD_FILTER_ALL)
  const [removing, setRemoving] = useState<DashboardAutomationItem | null>(null)
  const [made, setMade] = useState<string | null>(null)
  const list = useQuery(
    api.automations.list.queryOptions(
      {
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_AUTOMATION_STATUSES)),
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.automations.pathFilter())
  const pause = useMutation(
    api.automations.pause.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Automation paused', {
          description: 'Nobody new enters. People already inside wait where they are.',
        })
      },
      onError: dashboardFailed('Automation not paused'),
    }),
  )
  const resume = useMutation(
    api.automations.resume.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Automation resumed', {
          description: 'People who were held go on from where they stopped.',
        })
      },
      onError: dashboardFailed('Automation not resumed'),
    }),
  )
  const create = useMutation(
    api.automations.create.mutationOptions({
      onSuccess: (automation) => {
        void refresh()
        toast.success('Draft created', {
          description: `${automation.name} runs once you publish it.`,
        })
      },
      onError: dashboardFailed('Draft not created'),
    }),
  )
  const duplicate = useMutation(
    api.automations.duplicate.mutationOptions({
      onSuccess: (copy) => {
        void refresh()
        toast.success('Automation duplicated', {
          description: `${copy.name} is saved as a draft.`,
        })
      },
      onError: dashboardFailed('Automation not duplicated'),
    }),
  )
  const remove = useMutation(
    api.automations.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Automation deleted', {
          description: 'Runs still going end at their next step.',
        })
        setRemoving(null)
      },
      onError: dashboardFailed('Automation not deleted'),
    }),
  )

  useEffect(() => {
    if (!made || creating) return
    void navigate(dashboardPath(DASHBOARD_SCREENS.AUTOMATION, made), { viewTransition: true })
  }, [made, creating, navigate])

  const narrowed = Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL
  const pausing = pause.isPending ? pause.variables.id : null
  const switching = resume.isPending ? resume.variables.id : pausing

  const setRunning = (id: string, running: boolean) =>
    running ? resume.mutateAsync({ id }) : pause.mutateAsync({ id })

  const columns: DataColumn<DashboardAutomationItem>[] = [
    ...DASHBOARD_AUTOMATIONS_COLUMNS,
    {
      id: 'running',
      header: DASHBOARD_AUTOMATIONS_RUNNING_HEADER,
      kind: DATA_CELL_KINDS.CONTROL,
      align: DATA_COLUMN_ALIGNS.END,
      hideBelow: DATA_HIDE_BELOWS.MD,
      cell: (row) => (
        <DashboardAutomationsRunning
          automation={row}
          busy={switching === row.id}
          onChange={setRunning}
        />
      ),
    },
    dashboardActionsColumn<DashboardAutomationItem>((row) => (
      <DashboardRowMenu
        label={`Actions for ${row.name}`}
        actions={[
          {
            id: 'duplicate',
            label: 'Duplicate',
            icon: Copy,
            onSelect: () => duplicate.mutate({ id: row.id }),
          },
          {
            id: 'delete',
            label: 'Delete',
            icon: Trash,
            destructive: true,
            onSelect: () => setRemoving(row),
          },
        ]}
      />
    )),
  ]

  return (
    <ShellPage
      title="Automations"
      description="Flows that start from a trigger."
      contentLabel="Results"
      actions={
        <>
          <SegmentedLinks
            aria-label="Automations"
            size={SEGMENTED_TABS_SIZES.PANEL}
            items={DASHBOARD_AUTOMATIONS_VIEWS}
            value={DASHBOARD_SCREENS.AUTOMATIONS}
          />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.AUTOMATIONS}
            data-demo="create-automation"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label="Search automations"
            placeholder="Search by name"
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label="Status"
            value={status}
            onValueChange={rows.first(setStatus)}
            options={DASHBOARD_AUTOMATIONS_FILTERS}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(automationRowOf)}
          columns={columns}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.AUTOMATION, row.id)}
          rowLabel={(row) => row.name}
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUTOMATIONS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun="automations"
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title="Create an automation"
        description="Name it and pick where to start."
        fields={DASHBOARD_AUTOMATIONS_FIELDS}
        submitLabel="Create draft"
        onCreate={async (values) => {
          const starter = dashboardAutomationStarter(values[DASHBOARD_AUTOMATIONS_STARTER_FIELD])
          const automation = await create.mutateAsync({
            ...starter.draft,
            name: values[DASHBOARD_AUTOMATIONS_NAME_FIELD] || starter.name,
          })
          setMade(automation.id)
        }}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={`Delete ${removing?.name ?? 'this automation'}?`}
        description="Its versions go with it. Runs still going end at their next step."
        actionLabel="Delete automation"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
