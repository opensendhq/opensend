import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { studioExportPage } from '@/lib/dashboard-studio'
import {
  DASHBOARD_BROADCAST_AUDIENCE_ALL,
  DASHBOARD_BROADCAST_AUDIENCE_FIELD,
  DASHBOARD_BROADCAST_COLUMNS,
  DASHBOARD_BROADCAST_NAME_FIELD,
  DASHBOARD_BROADCAST_STATUS_FILTERS,
  DASHBOARD_DESIGN_START_CHOICE,
  DASHBOARD_FILTER_ALL,
  dashboardEmpty,
} from '@/constants/dashboard-lists'
import {
  DASHBOARD_BROADCAST_STARTER_HEADING,
  DASHBOARD_DESIGN_START_FIELD,
  DASHBOARD_DESIGN_START_HTML,
} from '@/constants/dashboard-design-studio'
import { designStarter } from '@/lib/dashboard-design-studio'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardBroadcast } from '@/types/interfaces/dashboard-lists'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { audienceOptionOf, broadcastRowOf, dashboardFilterOf } from '@/lib/dashboard-rows'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-live'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import {
  DASHBOARD_BROADCAST_NEW_DESCRIPTION,
  DASHBOARD_BROADCAST_NEW_SUBMIT,
  DASHBOARD_BROADCAST_NEW_TITLE,
  DASHBOARD_BROADCASTS_DESCRIPTION,
  DASHBOARD_BROADCASTS_SEARCH_LABEL,
  DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { Copy, PaperPlaneTilt, Trash } from '@phosphor-icons/react'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { broadcastPace } from '@/lib/dashboard-live'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  DASHBOARD_BROADCAST_CONFIRM_FIELDS,
  DASHBOARD_BROADCAST_DUPLICATED_DETAIL,
  DASHBOARD_BROADCAST_DUPLICATED_TITLE,
  DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE,
  DASHBOARD_BROADCAST_SEND,
  DASHBOARD_STUDIO_DUPLICATE,
  broadcastSendDescription,
  broadcastSendTitle,
} from '@/constants/dashboard-studio'

export function DashboardBroadcasts() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [made, setMade] = useState<string | null>(null)
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useState(DASHBOARD_FILTER_ALL)
  const [audience, setAudience] = useState(DASHBOARD_FILTER_ALL)
  const [removing, setRemoving] = useState<DashboardBroadcast | null>(null)
  const [sending, setSending] = useState<DashboardBroadcast | null>(null)
  const audiences = useQuery(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const exporter = useDashboardExport(DASHBOARD_SCREENS.BROADCASTS, (window) =>
    queryClient
      .fetchQuery(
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
        refetchInterval: (query) =>
          broadcastPace((query.state.data?.data ?? []).map((row) => row.status)),
      },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.broadcasts.pathFilter())
  const create = useMutation(
    api.broadcasts.create.mutationOptions({
      onSuccess: (broadcast) => {
        void refresh()
        toast.success('Draft created', {
          description: `${broadcast.name} is ready to write for ${broadcast.audienceName}.`,
        })
        setMade(broadcast.id)
      },
      onError: dashboardFailed('Draft not created'),
    }),
  )
  const duplicate = useMutation(
    api.broadcasts.duplicate.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(DASHBOARD_BROADCAST_DUPLICATED_TITLE, {
          description: DASHBOARD_BROADCAST_DUPLICATED_DETAIL,
        })
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE),
    }),
  )
  const send = useMutation(
    api.broadcasts.send.mutationOptions({
      onSuccess: (broadcast) => {
        void refresh()
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success('Broadcast scheduled', {
          description: `${broadcast.name} goes to ${broadcast.recipients.toLocaleString()} people.`,
        })
      },
      onError: dashboardFailed('Broadcast not sent'),
    }),
  )
  const remove = useMutation(
    api.broadcasts.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Broadcast deleted', { description: 'It will not be sent.' })
        setRemoving(null)
      },
      onError: dashboardFailed('Broadcast not deleted'),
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
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.BROADCASTS]}
      description={DASHBOARD_BROADCASTS_DESCRIPTION}
      contentLabel="Results"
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
            aria-label={DASHBOARD_BROADCASTS_SEARCH_LABEL}
            placeholder={DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label="Status"
            value={status}
            onValueChange={rows.first(setStatus)}
            options={DASHBOARD_BROADCAST_STATUS_FILTERS}
          />
          <DashboardFilterSelect
            label="Audience"
            value={audience}
            onValueChange={rows.first(setAudience)}
            options={[DASHBOARD_BROADCAST_AUDIENCE_ALL, ...options]}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(broadcastRowOf)}
          columns={[
            ...DASHBOARD_BROADCAST_COLUMNS,
            dashboardActionsColumn<DashboardBroadcast>((row) => (
              <DashboardRowMenu
                label={`Actions for ${row.name}`}
                actions={[
                  {
                    id: 'send',
                    label: 'Send now',
                    icon: PaperPlaneTilt,
                    reason:
                      row.status === DASHBOARD_BROADCAST_STATUSES.SENT
                        ? 'This broadcast was already sent.'
                        : undefined,
                    onSelect: () => setSending(row),
                  },
                  {
                    id: 'duplicate',
                    label: DASHBOARD_STUDIO_DUPLICATE,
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
          noun="broadcasts"
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_BROADCAST_NEW_TITLE}
        description={DASHBOARD_BROADCAST_NEW_DESCRIPTION}
        fields={[
          DASHBOARD_BROADCAST_NAME_FIELD,
          { ...DASHBOARD_BROADCAST_AUDIENCE_FIELD, options },
          DASHBOARD_DESIGN_START_CHOICE,
        ]}
        submitLabel={DASHBOARD_BROADCAST_NEW_SUBMIT}
        onCreate={(values) =>
          create.mutateAsync({
            name: values.name ?? '',
            audienceId: values.audience ?? '',
            ...(values[DASHBOARD_DESIGN_START_FIELD] === DASHBOARD_DESIGN_START_HTML
              ? {}
              : { design: designStarter(DASHBOARD_BROADCAST_STARTER_HEADING) }),
          })
        }
      />

      <DashboardCreateDialog
        open={sending !== null}
        onOpenChange={(open) => {
          if (!open) setSending(null)
        }}
        title={broadcastSendTitle(sending?.recipients ?? 0)}
        description={broadcastSendDescription(sending?.audience ?? '')}
        fields={DASHBOARD_BROADCAST_CONFIRM_FIELDS}
        submitLabel={DASHBOARD_BROADCAST_SEND}
        onCreate={async () => {
          if (sending) await send.mutateAsync({ id: sending.id })
        }}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={`Delete ${removing?.name ?? 'this broadcast'}?`}
        description="A scheduled broadcast is never sent. This cannot be undone."
        actionLabel="Delete broadcast"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
