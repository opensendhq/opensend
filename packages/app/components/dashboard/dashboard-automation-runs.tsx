import {
  DASHBOARD_EDITOR_RUN_CANCEL,
  DASHBOARD_EDITOR_RUN_CANCEL_DESCRIPTION,
  DASHBOARD_EDITOR_RUN_CANCEL_TITLE,
  DASHBOARD_EDITOR_RUN_COLUMNS,
  DASHBOARD_EDITOR_RUN_EMPTY,
  DASHBOARD_EDITOR_RUN_NOUN,
  DASHBOARD_EDITOR_RUN_SEARCH,
  DASHBOARD_EDITOR_RUN_STATUS_FILTERS,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_RUN_CANCEL_KEEP,
  DASHBOARD_EDITOR_RUN_FILTER_LABEL,
  DASHBOARD_EDITOR_RUN_SEARCH_LABEL,
  editorRunRowLabel,
} from '@/constants/dashboard-automation-editor-copy'
import { DashboardAutomationRunSheet } from '@/components/dashboard/dashboard-automation-run-sheet'
import type { DashboardAutomationRunsProps } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_FILTER_ALL, DASHBOARD_NO_MATCHES } from '@/constants/dashboard-lists'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import {
  DASHBOARD_LIVE_RUN_STATUSES,
  DASHBOARD_RUN_STATUSES,
} from '@repo/api/constants/dashboard-automations'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { useDashboardRunCancel } from '@/hooks/use-dashboard-run-cancel'
import type { DashboardEditorRunRow } from '@/types/interfaces/dashboard-automation-editor'
import { m } from '@repo/messages/paraglide/messages'
import { Prohibit } from '@phosphor-icons/react'
import { DASHBOARD_RUN_PARAM } from '@/constants/dashboard-automation-text'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { editorRunRowOf } from '@/lib/dashboard-automation-editor-runs'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { editorStepTitle } from '@/lib/dashboard-automation-editor'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFilterOf } from '@/lib/dashboard-rows'
import { valuesOf } from '@repo/api/constants/sets'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

export function DashboardAutomationRuns({ automationId, steps }: DashboardAutomationRunsProps) {
  const editorRunStatusFilters = useMemo(() => DASHBOARD_EDITOR_RUN_STATUS_FILTERS(), [])
  const editorRunColumns = useMemo(() => DASHBOARD_EDITOR_RUN_COLUMNS(), [])
  const api = useDashboard()
  const rows = useDashboardList()
  const [canceling, setCanceling] = useState<DashboardEditorRunRow | null>(null)
  const cancel = useDashboardRunCancel({ automationId, onDone: () => setCanceling(null) })
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_EDITOR_RUN_STATUS_FILTERS().map((option) => option.value),
  )
  const opened = params.get(DASHBOARD_RUN_PARAM)
  const setOpened = (runId: string | null) => {
    setParams(
      (current) => {
        const kept = new URLSearchParams(current)
        if (runId === null) kept.delete(DASHBOARD_RUN_PARAM)
        else kept.set(DASHBOARD_RUN_PARAM, runId)
        return kept
      },
      { replace: true },
    )
  }
  const list = useQuery(
    api.runs.list.queryOptions(
      {
        automationId,
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_RUN_STATUSES)),
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const names = Object.fromEntries(steps.map((step) => [step.id, editorStepTitle(step)]))
  const narrowed = Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className={SHELL_TOOLBAR_CLASS}>
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={DASHBOARD_EDITOR_RUN_SEARCH_LABEL()}
          placeholder={DASHBOARD_EDITOR_RUN_SEARCH()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <DashboardFilterSelect
          label={DASHBOARD_EDITOR_RUN_FILTER_LABEL()}
          value={status}
          onValueChange={rows.first(setStatus)}
          options={editorRunStatusFilters}
        />
      </div>
      <div className="min-w-0" data-demo="runs-list">
        <DataTable
          items={list.data?.data.map((run) => editorRunRowOf(run, names))}
          columns={[
            ...editorRunColumns,
            dashboardActionsColumn<DashboardEditorRunRow>((row) =>
              DASHBOARD_LIVE_RUN_STATUSES.includes(row.status) ? (
                <DashboardRowMenu
                  label={m['dashboard.automationRuns.actionsFor']({ email: row.email })}
                  actions={[
                    {
                      id: 'cancel',
                      label: DASHBOARD_EDITOR_RUN_CANCEL(),
                      icon: Prohibit,
                      destructive: true,
                      onSelect: () => setCanceling(row),
                    },
                  ]}
                />
              ) : null,
            ),
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          onRowClick={(row) => setOpened(row.id)}
          rowLabel={(row) => editorRunRowLabel(row.email)}
          empty={narrowed ? DASHBOARD_NO_MATCHES() : DASHBOARD_EDITOR_RUN_EMPTY()}
        />
      </div>
      <DashboardPager
        list={rows}
        total={list.data?.total}
        failed={list.isError}
        noun={DASHBOARD_EDITOR_RUN_NOUN()}
      />
      <DashboardRemoveDialog
        open={canceling !== null}
        onOpenChange={(open) => {
          if (!open) setCanceling(null)
        }}
        title={DASHBOARD_EDITOR_RUN_CANCEL_TITLE()}
        description={DASHBOARD_EDITOR_RUN_CANCEL_DESCRIPTION()}
        actionLabel={DASHBOARD_EDITOR_RUN_CANCEL()}
        cancelLabel={DASHBOARD_EDITOR_RUN_CANCEL_KEEP()}
        busy={cancel.busy}
        onConfirm={() => {
          if (canceling) cancel.run(canceling.id)
        }}
      />
      <DashboardAutomationRunSheet
        automationId={automationId}
        runId={opened}
        onClose={() => setOpened(null)}
      />
    </div>
  )
}
