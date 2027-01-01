import {
  DASHBOARD_SUPPRESSED_DESCRIPTION,
  DASHBOARD_SUPPRESSED_SEARCH_LABEL,
  DASHBOARD_SUPPRESSED_SEARCH_PLACEHOLDER,
  DASHBOARD_SUPPRESSION_ADD_DESCRIPTION,
  DASHBOARD_SUPPRESSION_ADD_TITLE,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_SUPPRESSED_COLUMNS,
  DASHBOARD_SUPPRESSED_OFF,
  DASHBOARD_SUPPRESSED_PARTLY,
  DASHBOARD_SUPPRESSION_FIELDS,
  DASHBOARD_SUPPRESSION_FILTERS,
} from '@/constants/dashboard-suppressed-lists'
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { DashboardSuppressed as SuppressedRow } from '@/types/interfaces/dashboard-lists'
import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_SUPPRESSION_REASONS } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_SUPPRESSION_PAGE } from '@/constants/dashboard-list-windows'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { useDashboardSearch } from '@/hooks/use-dashboard-search'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { LoadMoreRow } from '@repo/ui/components/load-more-row'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { suppressedRowOf } from '@/lib/dashboard-email-rows'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardFailed, dashboardFailureText } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { Trash } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardSuppressed() {
  const suppressionFilters = useMemo(() => DASHBOARD_SUPPRESSION_FILTERS(), [])
  const suppressionFields = useMemo(() => DASHBOARD_SUPPRESSION_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const { query, setQuery, search } = useDashboardSearch()
  const [reason, setReason] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.REASON,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_SUPPRESSION_FILTERS().map((option) => option.value),
  )
  const [removing, setRemoving] = useState<SuppressedRow | null>(null)
  const exporter = useDashboardExport(DASHBOARD_SCREENS.SUPPRESSED, (window) =>
    queryClient.query(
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
        toast.success(m['dashboard.suppressed.addressSuppressed'](), {
          description: m['dashboard.suppressed.nothingIsSentTo']({ email: made.email }),
        })
      },
      onError: dashboardFailed(m['dashboard.suppressed.addressNotSuppressed']()),
    }),
  )
  const remove = useMutation(
    api.suppressions.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(m['dashboard.suppressed.addressRemoved'](), {
          description: m['dashboard.suppressed.itCanBeSent'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.suppressed.addressNotRemoved']()),
    }),
  )

  const pages = list.data?.pages
  const connected = pages?.[0]?.connected ?? true
  const narrowed = Boolean(search) || reason !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SUPPRESSED]?.()}
      description={DASHBOARD_SUPPRESSED_DESCRIPTION()}
      contentLabel={m['dashboard.suppressed.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.SUPPRESSED}
            data-demo="suppress-address"
            disabled={!connected}
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={query}
            onChange={setQuery}
            aria-label={DASHBOARD_SUPPRESSED_SEARCH_LABEL()}
            placeholder={DASHBOARD_SUPPRESSED_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardEmailKindFilter value={DASHBOARD_SCREENS.SUPPRESSED} />
          <DashboardFilterSelect
            label={m['dashboard.suppressed.reason']()}
            value={reason}
            onValueChange={setReason}
            options={suppressionFilters}
          />
        </>
      }
    >
      <div className="grid gap-3" data-demo="suppressed-list">
        <DataTable
          items={pages?.flatMap((page) => page.data.map(suppressedRowOf))}
          columns={[
            ...DASHBOARD_SUPPRESSED_COLUMNS(),
            dashboardActionsColumn<SuppressedRow>((row) =>
              row.removable ? (
                <DashboardRowMenu
                  label={m['dashboard.suppressed.actionsFor']({ email: row.email })}
                  actions={[
                    {
                      id: 'remove',
                      label: m['dashboard.suppressed.remove'](),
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
          error={{ description: dashboardFailureText(list.error) }}
          onRetry={() => void list.refetch()}
          empty={
            !connected
              ? DASHBOARD_SUPPRESSED_OFF()
              : list.hasNextPage
                ? DASHBOARD_SUPPRESSED_PARTLY()
                : dashboardEmpty(DASHBOARD_SCREENS.SUPPRESSED, narrowed)
          }
        />
        {list.hasNextPage ? (
          <LoadMoreRow
            label={m['dashboard.suppressed.loadMore']()}
            busy={list.isFetchingNextPage}
            onLoadMore={() => void list.fetchNextPage()}
          />
        ) : null}
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_SUPPRESSION_ADD_TITLE()}
        description={DASHBOARD_SUPPRESSION_ADD_DESCRIPTION()}
        fields={suppressionFields}
        submitLabel={DASHBOARD_SUPPRESSION_ADD_TITLE()}
        onCreate={(values) => create.mutateAsync({ email: values.email ?? '' })}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.suppressed.remove2']({
          value: removing?.email ?? m['dashboard.suppressed.thisAddress'](),
        })}
        description={m['dashboard.suppressed.itCanBeSent2']()}
        actionLabel={m['dashboard.suppressed.removeAddress']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
