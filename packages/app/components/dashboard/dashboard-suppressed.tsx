import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import {
  DASHBOARD_FILTER_ALL,
  DASHBOARD_SUPPRESSED_COLUMNS,
  DASHBOARD_SUPPRESSED_OFF,
  DASHBOARD_SUPPRESSION_FIELDS,
  DASHBOARD_SUPPRESSION_FILTERS,
  DASHBOARD_SUPPRESSION_PAGE,
  dashboardEmpty,
} from '@/constants/dashboard-lists'
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { DashboardSuppressed as SuppressedRow } from '@/types/interfaces/dashboard-lists'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DASHBOARD_SUPPRESSION_REASONS } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { dashboardFilterOf, suppressedRowOf } from '@/lib/dashboard-rows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { useDashboardSearch } from '@/hooks/use-dashboard-search'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ActionButton } from '@repo/ui/components/action-button'
import { LoadMoreRow } from '@repo/ui/components/load-more-row'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { valuesOf } from '@repo/api/constants/sets'
import { Plus, Trash } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardSuppressed() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const { query, setQuery, search } = useDashboardSearch()
  const [reason, setReason] = useState(DASHBOARD_FILTER_ALL)
  const [removing, setRemoving] = useState<SuppressedRow | null>(null)
  const exporter = useDashboardExport(DASHBOARD_SCREENS.SUPPRESSED, (window) =>
    queryClient.fetchQuery(
      api.suppressions.list.queryOptions({
        q: search || undefined,
        reason: dashboardFilterOf(reason, valuesOf(DASHBOARD_SUPPRESSION_REASONS)),
        limit: window.limit,
        cursor: window.cursor,
      }),
    ),
  )
  const list = useInfiniteQuery(
    api.suppressions.list.infiniteQueryOptions(
      {
        q: search || undefined,
        reason: dashboardFilterOf(reason, valuesOf(DASHBOARD_SUPPRESSION_REASONS)),
        limit: DASHBOARD_SUPPRESSION_PAGE,
      },
      {
        getNextPageParam: (last) => last.next ?? undefined,
        placeholderData: keepPreviousData,
        refetchInterval: DASHBOARD_LIVE_MS.SLOW,
      },
    ),
  )
  const refresh = () => void queryClient.invalidateQueries(api.suppressions.pathFilter())
  const create = useMutation(
    api.suppressions.create.mutationOptions({
      onSuccess: (made) => {
        refresh()
        toast.success('Address suppressed', { description: `Nothing is sent to ${made.email}.` })
      },
      onError: dashboardFailed('Address not suppressed'),
    }),
  )
  const remove = useMutation(
    api.suppressions.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success('Address removed', { description: 'It can be sent to again.' })
        setRemoving(null)
      },
      onError: dashboardFailed('Address not removed'),
    }),
  )

  const pages = list.data?.pages
  const connected = pages?.[0]?.connected ?? true
  const narrowed = Boolean(search) || reason !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      title="Suppressed"
      description="Addresses you no longer send to."
      contentLabel="Results"
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <ActionButton
            size="sm"
            keys={DASHBOARD_ACTION_KEYS}
            disabled={!connected}
            onClick={() => setCreating(true)}
          >
            <Plus />
            Suppress address
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <SearchField
            value={query}
            onChange={setQuery}
            aria-label="Search suppressed addresses"
            placeholder="Search by address"
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardEmailKindFilter value={DASHBOARD_SCREENS.SUPPRESSED} />
          <DashboardFilterSelect
            label="Reason"
            value={reason}
            onValueChange={setReason}
            options={DASHBOARD_SUPPRESSION_FILTERS}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={pages?.flatMap((page) => page.data.map(suppressedRowOf))}
          columns={[
            ...DASHBOARD_SUPPRESSED_COLUMNS,
            dashboardActionsColumn<SuppressedRow>((row) =>
              row.removable ? (
                <DashboardRowMenu
                  label={`Actions for ${row.email}`}
                  actions={[
                    {
                      id: 'remove',
                      label: 'Remove',
                      icon: Trash,
                      destructive: true,
                      onSelect: () => setRemoving(row),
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
          empty={
            connected
              ? dashboardEmpty(DASHBOARD_SCREENS.SUPPRESSED, narrowed)
              : DASHBOARD_SUPPRESSED_OFF
          }
        />
        {list.hasNextPage ? (
          <LoadMoreRow
            label="Load more"
            busy={list.isFetchingNextPage}
            onLoadMore={() => void list.fetchNextPage()}
          />
        ) : null}
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title="Suppress address"
        description="Nothing is sent to it any more."
        fields={DASHBOARD_SUPPRESSION_FIELDS}
        submitLabel="Suppress address"
        onCreate={(values) => create.mutateAsync({ email: values.email ?? '' })}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={`Remove ${removing?.email ?? 'this address'}?`}
        description="It can be sent to again."
        actionLabel="Remove address"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
