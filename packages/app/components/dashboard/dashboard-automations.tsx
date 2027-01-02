import {
  DASHBOARD_AUTOMATION_NEW_DESCRIPTION,
  DASHBOARD_AUTOMATION_NEW_SUBMIT,
  DASHBOARD_AUTOMATION_NEW_TITLE,
  DASHBOARD_AUTOMATIONS_DESCRIPTION,
  DASHBOARD_AUTOMATIONS_SEARCH_LABEL,
  DASHBOARD_AUTOMATIONS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_AUTOMATIONS_COLUMNS,
  DASHBOARD_AUTOMATIONS_FIELDS,
  DASHBOARD_AUTOMATIONS_FILTERS,
  DASHBOARD_AUTOMATIONS_NAME_FIELD,
  DASHBOARD_AUTOMATIONS_RUNNING_HEADER,
  DASHBOARD_AUTOMATIONS_STARTER_FIELD,
} from '@/constants/dashboard-automations'
import {
  DATA_CELL_KINDS,
  DATA_COLUMN_ALIGNS,
  DATA_HIDE_BELOWS,
  SEARCH_TOOLBAR_CLASS,
} from '@repo/ui/constants/ui'
import { DashboardAutomationsRunning } from '@/components/dashboard/dashboard-automations-running'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardAutomationsTabs } from '@/components/dashboard/dashboard-automations-tabs'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { dashboardAutomationStarter } from '@/constants/dashboard-automation-starters'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { automationRowOf } from '@/lib/dashboard-automation-rows'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { useEffect, useMemo, useState } from 'react'
import { valuesOf } from '@repo/api/constants/sets'
import { Copy, Trash } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'

export function DashboardAutomations() {
  const automationsFilters = useMemo(() => DASHBOARD_AUTOMATIONS_FILTERS(), [])
  const automationsFields = useMemo(() => DASHBOARD_AUTOMATIONS_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_AUTOMATIONS_FILTERS().map((option) => option.value),
  )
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
        toast.success(m['dashboard.automations.automationPaused'](), {
          description: m['dashboard.automations.nobodyNewEntersPeople'](),
        })
        return refresh()
      },
      onError: dashboardFailed(m['dashboard.automations.automationNotPaused']()),
    }),
  )
  const resume = useMutation(
    api.automations.resume.mutationOptions({
      onSuccess: () => {
        toast.success(m['dashboard.automations.automationResumed'](), {
          description: m['dashboard.automations.peopleWhoWereHeld'](),
        })
        return refresh()
      },
      onError: dashboardFailed(m['dashboard.automations.automationNotResumed']()),
    }),
  )
  const create = useMutation(
    api.automations.create.mutationOptions({
      onSuccess: (automation) => {
        void refresh()
        queryClient.setQueryData(api.automations.get.queryKey({ id: automation.id }), automation)
        toast.success(m['dashboard.automations.draftCreated'](), {
          description: m['dashboard.automations.runsOnceYouPublish']({ name: automation.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.automations.draftNotCreated']()),
    }),
  )
  const duplicate = useMutation(
    api.automations.duplicate.mutationOptions({
      onSuccess: (copy) => {
        void refresh()
        toast.success(m['dashboard.automations.automationDuplicated'](), {
          description: m['dashboard.automations.isSavedAsA']({ name: copy.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.automations.automationNotDuplicated']()),
    }),
  )
  const remove = useMutation(
    api.automations.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(m['dashboard.automations.automationDeleted'](), {
          description: m['dashboard.automations.runsStillGoingEnd'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.automations.automationNotDeleted']()),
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
    ...DASHBOARD_AUTOMATIONS_COLUMNS(),
    {
      id: 'running',
      header: DASHBOARD_AUTOMATIONS_RUNNING_HEADER,
      kind: DATA_CELL_KINDS.CONTROL,
      align: DATA_COLUMN_ALIGNS.END,
      hideBelow: DATA_HIDE_BELOWS.MD,
      cell: (row) => (
        <DashboardAutomationsRunning
          automation={row}
          wanted={switching === row.id ? resume.isPending : null}
          onChange={setRunning}
        />
      ),
    },
    dashboardActionsColumn<DashboardAutomationItem>((row) => (
      <DashboardRowMenu
        label={m['dashboard.automations.actionsFor']({ name: row.name })}
        actions={[
          {
            id: 'duplicate',
            label: m['dashboard.automations.duplicate'](),
            icon: Copy,
            onSelect: () => duplicate.mutate({ id: row.id }),
          },
          {
            id: 'delete',
            label: m['dashboard.automations.delete'](),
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
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.AUTOMATIONS]?.()}
      description={DASHBOARD_AUTOMATIONS_DESCRIPTION()}
      contentLabel={m['dashboard.automations.results']()}
      actions={
        <DashboardKeyAction
          screen={DASHBOARD_SCREENS.AUTOMATIONS}
          data-demo="create-automation"
          onClick={() => setCreating(true)}
        />
      }
      tabs={<DashboardAutomationsTabs value={DASHBOARD_SCREENS.AUTOMATIONS} />}
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_AUTOMATIONS_SEARCH_LABEL()}
            placeholder={DASHBOARD_AUTOMATIONS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['dashboard.automations.status']()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={automationsFilters}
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
          rowLabel={(row) => [row.name, row.description].filter(Boolean).join(' ')}
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUTOMATIONS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.automations.automations']()}
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_AUTOMATION_NEW_TITLE()}
        description={DASHBOARD_AUTOMATION_NEW_DESCRIPTION()}
        fields={automationsFields}
        submitLabel={DASHBOARD_AUTOMATION_NEW_SUBMIT()}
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
        title={m['dashboard.automations.delete2']({
          value: removing?.name ?? m['dashboard.automations.thisAutomation'](),
        })}
        description={m['dashboard.automations.itsVersionsGoWith']()}
        actionLabel={m['dashboard.automations.deleteAutomation']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
