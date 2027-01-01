import {
  DASHBOARD_BROADCAST_CONFIRM_FIELDS,
  DASHBOARD_BROADCAST_DUPLICATED_DETAIL,
  DASHBOARD_BROADCAST_DUPLICATED_TITLE,
  DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE,
  DASHBOARD_BROADCAST_SEND,
  DASHBOARD_STUDIO_DUPLICATE,
  broadcastSendTitle,
} from '@/constants/dashboard-studio'
import {
  DASHBOARD_BROADCAST_NEW_DESCRIPTION,
  DASHBOARD_BROADCAST_NEW_SUBMIT,
  DASHBOARD_BROADCAST_NEW_TITLE,
  DASHBOARD_BROADCASTS_DESCRIPTION,
  DASHBOARD_BROADCASTS_SEARCH_LABEL,
  DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_BROADCAST_AUDIENCE_ALL,
  DASHBOARD_BROADCAST_AUDIENCE_FIELD,
  DASHBOARD_BROADCAST_COLUMNS,
  DASHBOARD_BROADCAST_STATUS_FILTERS,
} from '@/constants/dashboard-broadcast-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardStarterGallery } from '@/components/dashboard/dashboard-starter-gallery'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { broadcastRowOf, broadcastSendReason } from '@/lib/dashboard-broadcast-rows'
import { useDashboardBroadcastRefuser } from '@/hooks/use-dashboard-broadcast-refuser'
import { DashboardBroadcastsOff } from '@/components/dashboard/dashboard-broadcasts-off'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_BROADCAST_GALLERY_NAME } from '@/constants/dashboard-starters'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardBroadcast } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { Copy, PaperPlaneTilt, Trash } from '@phosphor-icons/react'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { audienceOptionOf } from '@/lib/dashboard-people-rows'
import { broadcastFromChoice } from '@/lib/dashboard-starters'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { broadcastSendLine } from '@/lib/dashboard-broadcast-cost'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { studioExportPage } from '@/lib/dashboard-studio'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { broadcastPace } from '@/lib/dashboard-live'
import { useEffect, useMemo, useState } from 'react'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'

export function DashboardBroadcasts() {
  const broadcastStatusFilters = useMemo(() => DASHBOARD_BROADCAST_STATUS_FILTERS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const refuser = useDashboardBroadcastRefuser()
  const workspace = useDashboardWorkspace()
  const [made, setMade] = useState<string | null>(null)
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_BROADCAST_STATUS_FILTERS().map((option) => option.value),
  )
  const [audience, setAudience] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.AUDIENCE,
    DASHBOARD_FILTER_ALL,
  )
  const [removing, setRemoving] = useState<DashboardBroadcast | null>(null)
  const [sending, setSending] = useState<DashboardBroadcast | null>(null)
  const audiences = useQuery(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const exporter = useDashboardExport(DASHBOARD_SCREENS.BROADCASTS, (window) =>
    queryClient
      .query(
        api.broadcasts.list.queryOptions({
          q: rows.search,
          status: dashboardFilterOf(status, valuesOf(DASHBOARD_BROADCAST_STATUSES)),
          audienceId: audience === DASHBOARD_FILTER_ALL ? undefined : audience,
          limit: window.limit,
          offset: window.offset,
        }),
      )
      .then(studioExportPage),
  )
  const list = useQuery(
    api.broadcasts.list.queryOptions(
      {
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_BROADCAST_STATUSES)),
        audienceId: audience === DASHBOARD_FILTER_ALL ? undefined : audience,
        ...rows.window,
      },
      {
        placeholderData: keepPreviousData,
        refetchInterval: (query) => broadcastPace(query.state.data?.data ?? []),
      },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.broadcasts.pathFilter())
  const create = useMutation(
    api.broadcasts.create.mutationOptions({
      onSuccess: (broadcast) => {
        void refresh()
        queryClient.setQueryData(api.broadcasts.get.queryKey({ id: broadcast.id }), broadcast)
        toast.success(m['dashboard.broadcasts.draftCreated'](), {
          description: m['dashboard.broadcasts.isReadyToWrite']({
            name: broadcast.name,
            audienceName: broadcast.audienceName,
          }),
        })
        setMade(broadcast.id)
      },
      onError: dashboardFailed(m['dashboard.broadcasts.draftNotCreated']()),
    }),
  )
  const duplicate = useMutation(
    api.broadcasts.duplicate.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(DASHBOARD_BROADCAST_DUPLICATED_TITLE(), {
          description: DASHBOARD_BROADCAST_DUPLICATED_DETAIL(),
        })
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE()),
    }),
  )
  const send = useMutation(
    api.broadcasts.send.mutationOptions({
      onSuccess: (broadcast) => {
        void refresh()
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(m['dashboard.broadcasts.broadcastScheduled'](), {
          description: m['dashboard.broadcasts.goesToPeople']({
            name: broadcast.name,
            recipients: broadcast.recipients.toLocaleString(),
          }),
        })
      },
      onError: dashboardFailed(m['dashboard.broadcasts.broadcastNotSent']()),
    }),
  )
  const remove = useMutation(
    api.broadcasts.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(m['dashboard.broadcasts.broadcastDeleted'](), {
          description: m['dashboard.broadcasts.itWillNotBe'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.broadcasts.broadcastNotDeleted']()),
    }),
  )
  const options = (audiences.data?.data ?? []).map(audienceOptionOf)
  useEffect(() => {
    if (!made || creating) return
    void navigate(dashboardPath(DASHBOARD_SCREENS.BROADCAST, made), { viewTransition: true })
  }, [made, creating, navigate])

  const narrowed =
    Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL || audience !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.BROADCASTS]?.()}
      description={DASHBOARD_BROADCASTS_DESCRIPTION()}
      contentLabel={m['dashboard.broadcasts.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.BROADCASTS}
            data-demo="new-broadcast"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_BROADCASTS_SEARCH_LABEL()}
            placeholder={DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['dashboard.broadcasts.status']()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={broadcastStatusFilters}
          />
          <DashboardFilterSelect
            label={m['dashboard.broadcasts.audience']()}
            value={audience}
            onValueChange={rows.first(setAudience)}
            options={[DASHBOARD_BROADCAST_AUDIENCE_ALL(), ...options]}
          />
        </>
      }
    >
      <div className="grid gap-3">
        {refuser === null ? null : <DashboardBroadcastsOff name={refuser} />}
        <DataTable
          items={list.data?.data.map(broadcastRowOf)}
          columns={[
            ...DASHBOARD_BROADCAST_COLUMNS(),
            dashboardActionsColumn<DashboardBroadcast>((row) => (
              <DashboardRowMenu
                label={m['dashboard.broadcasts.actionsFor']({ name: row.name })}
                actions={[
                  {
                    id: 'send',
                    label: m['dashboard.broadcasts.sendNow'](),
                    icon: PaperPlaneTilt,
                    reason: broadcastSendReason(row.status, refuser),
                    onSelect: () => setSending(row),
                  },
                  {
                    id: 'duplicate',
                    label: DASHBOARD_STUDIO_DUPLICATE(),
                    icon: Copy,
                    onSelect: () => duplicate.mutate({ id: row.id }),
                  },
                  {
                    id: 'delete',
                    label: m['dashboard.broadcasts.delete'](),
                    icon: Trash,
                    destructive: true,
                    onSelect: () => setRemoving(row),
                  },
                ]}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.BROADCAST, row.id)}
          rowLabel={(row) => row.name}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={dashboardEmpty(DASHBOARD_SCREENS.BROADCASTS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.broadcasts.broadcasts']()}
        />
      </div>

      <DashboardStarterGallery
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_BROADCAST_NEW_TITLE()}
        description={DASHBOARD_BROADCAST_NEW_DESCRIPTION()}
        submitLabel={DASHBOARD_BROADCAST_NEW_SUBMIT()}
        namePlaceholder={DASHBOARD_BROADCAST_GALLERY_NAME()}
        fields={[{ ...DASHBOARD_BROADCAST_AUDIENCE_FIELD(), options }]}
        onCreate={(choice) =>
          create.mutateAsync(
            broadcastFromChoice(
              choice,
              choice.values[DASHBOARD_BROADCAST_AUDIENCE_FIELD().id] ?? '',
            ),
          )
        }
      />

      <DashboardCreateDialog
        open={sending !== null}
        onOpenChange={(open) => {
          if (!open) setSending(null)
        }}
        title={broadcastSendTitle(sending?.recipients ?? 0)}
        description={broadcastSendLine(
          workspace.data,
          sending?.audience ?? '',
          sending?.recipients ?? 0,
        )}
        fields={DASHBOARD_BROADCAST_CONFIRM_FIELDS}
        submitLabel={DASHBOARD_BROADCAST_SEND()}
        onCreate={async () => {
          if (sending) await send.mutateAsync({ id: sending.id })
        }}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.broadcasts.delete2']({
          value: removing?.name ?? m['dashboard.broadcasts.thisBroadcast'](),
        })}
        description={m['dashboard.broadcasts.aScheduledBroadcastIs']()}
        actionLabel={m['dashboard.broadcasts.deleteBroadcast']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
