import {
  DASHBOARD_EVENTS_COLUMNS,
  DASHBOARD_EVENTS_DEFINE_FIELDS,
  DASHBOARD_EVENTS_NAME_FIELD,
  DASHBOARD_EVENTS_SCHEMA_FIELD,
} from '@/constants/dashboard-events'
import { DashboardEventSendDialog } from '@/components/dashboard/dashboard-event-send-dialog'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardEventDetail } from '@/components/dashboard/dashboard-event-detail'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_LIST_LIMIT, DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_EVENTS_DESCRIPTION,
  DASHBOARD_EVENTS_SEARCH_LABEL,
  DASHBOARD_EVENTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardEventItem } from '@/types/interfaces/dashboard-events'
import { ListPlus, PaperPlaneTilt, Trash } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DashboardAutomationsTabs } from '@/components/dashboard/dashboard-automations-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DataTable } from '@repo/ui/components/data-table'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { eventSchemaOf } from '@/lib/dashboard-events'
import { eventRowOf } from '@/lib/dashboard-rows'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardEvents() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [defining, setDefining] = useState(false)
  const [preset, setPreset] = useState('')
  const [watching, setWatching] = useState<DashboardEventItem | null>(null)
  const [removing, setRemoving] = useState<DashboardEventItem | null>(null)
  const list = useQuery(
    api.events.list.queryOptions(
      { q: rows.search, ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const known = useQuery(api.events.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }))
  const refresh = () => queryClient.invalidateQueries(api.events.pathFilter())
  const define = useMutation(
    api.events.create.mutationOptions({
      onSuccess: (event) => {
        void refresh()
        toast.success('Event defined', { description: `${event.name} is ready to be sent.` })
      },
      onError: dashboardFailed('Event not defined'),
    }),
  )
  const remove = useMutation(
    api.events.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Event deleted', {
          description: 'Sending it again defines it again.',
        })
        setRemoving(null)
      },
      onError: dashboardFailed('Event not deleted'),
    }),
  )

  const send = (name: string) => {
    setWatching(null)
    setPreset(name)
    setCreating(true)
  }

  return (
    <ShellPage
      title="Events"
      description={DASHBOARD_EVENTS_DESCRIPTION}
      contentLabel="Results"
      actions={
        <>
          <MoreMenu header iconOnly>
            <MenuActionItem
              icon={ListPlus}
              label="Define event"
              onSelect={() => setDefining(true)}
            />
          </MoreMenu>
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.EVENTS}
            data-demo="send-event"
            onClick={() => send('')}
          />
        </>
      }
      tabs={<DashboardAutomationsTabs value={DASHBOARD_SCREENS.EVENTS} />}
      toolbar={
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={DASHBOARD_EVENTS_SEARCH_LABEL}
          placeholder={DASHBOARD_EVENTS_SEARCH_PLACEHOLDER}
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(eventRowOf)}
          columns={[
            ...DASHBOARD_EVENTS_COLUMNS,
            dashboardActionsColumn<DashboardEventItem>((row) => (
              <DashboardRowMenu
                label={`Actions for ${row.name}`}
                actions={[
                  {
                    id: 'send',
                    label: 'Send this event',
                    icon: PaperPlaneTilt,
                    onSelect: () => send(row.name),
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
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          onRowClick={setWatching}
          rowLabel={(row) => row.name}
          empty={dashboardEmpty(DASHBOARD_SCREENS.EVENTS, Boolean(rows.search), () => send(''))}
        />
        <DashboardPager list={rows} total={list.data?.total} failed={list.isError} noun="events" />
      </div>

      <DashboardEventSendDialog
        open={creating}
        onOpenChange={(open) => {
          if (!open) setPreset('')
          setCreating(open)
        }}
        names={(known.data?.data ?? []).map((event) => event.name)}
        preset={preset}
      />

      <DashboardCreateDialog
        open={defining}
        onOpenChange={setDefining}
        title="Define event"
        description="Name it, and say what its data carries."
        fields={DASHBOARD_EVENTS_DEFINE_FIELDS}
        submitLabel="Define event"
        onCreate={(values) => {
          const reading = eventSchemaOf(values[DASHBOARD_EVENTS_SCHEMA_FIELD] ?? '')
          if (reading.problem) {
            toast.error('Event not defined', { description: reading.problem })
            throw new Error(reading.problem)
          }
          return define.mutateAsync({
            name: values[DASHBOARD_EVENTS_NAME_FIELD] ?? '',
            schema: reading.schema ?? undefined,
          })
        }}
      />

      <DashboardEventDetail event={watching} onClose={() => setWatching(null)} onSend={send} />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={`Delete ${removing?.name ?? 'this event'}?`}
        description="Its fields are forgotten. Automations that listen for it keep listening."
        actionLabel="Delete event"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
