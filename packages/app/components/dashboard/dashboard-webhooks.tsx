import {
  DASHBOARD_WEBHOOK_ADD_DESCRIPTION,
  DASHBOARD_WEBHOOK_ADD_TITLE,
  DASHBOARD_WEBHOOK_EVENTS_ACTION,
  DASHBOARD_WEBHOOK_EVENTS_FAILED,
  DASHBOARD_WEBHOOK_EVENTS_SAVED,
  DASHBOARD_WEBHOOK_EVENTS_SUBMIT,
  DASHBOARD_WEBHOOK_EVENTS_TITLE,
  DASHBOARD_WEBHOOK_SECRET_DESCRIPTION,
  DASHBOARD_WEBHOOK_SECRET_NOTICE,
  DASHBOARD_WEBHOOK_SECRET_TITLE,
  DASHBOARD_WEBHOOKS_DESCRIPTION,
  DASHBOARD_WEBHOOKS_SEARCH_LABEL,
  DASHBOARD_WEBHOOKS_SEARCH_PLACEHOLDER,
  dashboardWebhookEventsSaved,
} from '@/constants/dashboard-webhook-copy'
import {
  DASHBOARD_WEBHOOK_COLUMNS,
  DASHBOARD_WEBHOOK_EVENT_SETS,
  DASHBOARD_WEBHOOK_STATUS_FILTERS,
  dashboardWebhookFields,
} from '@/constants/dashboard-webhook-lists'
import {
  DASHBOARD_DELIVERY_STATES,
  DASHBOARD_WEBHOOK_FORMATS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import { webhookEventFieldsOf, webhookEventsDescriptionOf } from '@/lib/dashboard-webhook-events'
import { useDashboardUntracked } from '@/hooks/use-dashboard-untracked'
import { DashboardWebhookDeliveries } from '@/components/dashboard/dashboard-webhook-deliveries'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Funnel, ListChecks, PaperPlaneTilt, Pause, Play, Trash } from '@phosphor-icons/react'
import { DashboardSecretDialog } from '@/components/dashboard/dashboard-secret-dialog'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardWebhook } from '@/types/interfaces/dashboard-lists'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { webhookRowOf } from '@/lib/dashboard-webhook-rows'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardWebhooks() {
  const webhookStatusFilters = useMemo(() => DASHBOARD_WEBHOOK_STATUS_FILTERS(), [])
  const untracked = useDashboardUntracked()
  const webhookFields = useMemo(() => dashboardWebhookFields(untracked), [untracked])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_WEBHOOK_STATUS_FILTERS().map((option) => option.value),
  )
  const [secret, setSecret] = useState<string | null>(null)
  const [removing, setRemoving] = useState<DashboardWebhook | null>(null)
  const [watching, setWatching] = useState<DashboardWebhook | null>(null)
  const [tuning, setTuning] = useState<DashboardWebhook | null>(null)
  const exporter = useDashboardExport(DASHBOARD_SCREENS.WEBHOOKS, (window) =>
    queryClient.query(
      api.webhooks.list.queryOptions({
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_WEBHOOK_STATUSES)),
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.webhooks.list.queryOptions(
      {
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_WEBHOOK_STATUSES)),
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const tunedEvents = list.data?.data.find((webhook) => webhook.id === tuning?.id)?.events ?? []
  const refresh = () => queryClient.invalidateQueries(api.webhooks.pathFilter())
  const create = useMutation(
    api.webhooks.create.mutationOptions({
      onSuccess: (webhook) => {
        void refresh()
        setSecret(webhook.secret)
      },
      onError: dashboardFailed(m['dashboard.webhooks.webhookNotAdded']()),
    }),
  )
  const update = useMutation(
    api.webhooks.update.mutationOptions({
      onSuccess: (webhook) => {
        void refresh()
        const enabled = webhook.status === DASHBOARD_WEBHOOK_STATUSES.ENABLED
        toast.success(
          enabled
            ? m['dashboard.webhooks.webhookSwitchedOn']()
            : m['dashboard.webhooks.webhookSwitchedOff'](),
          {
            description: enabled
              ? m['dashboard.webhooks.eventsArePostedTo']()
              : m['dashboard.webhooks.nothingIsPostedTo'](),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.webhooks.webhookNotChanged']()),
    }),
  )
  const retune = useMutation(
    api.webhooks.update.mutationOptions({
      onSuccess: (webhook) => {
        void refresh()
        setTuning(null)
        toast.success(DASHBOARD_WEBHOOK_EVENTS_SAVED(), {
          description: dashboardWebhookEventsSaved(webhook.events.length),
        })
      },
      onError: dashboardFailed(DASHBOARD_WEBHOOK_EVENTS_FAILED()),
    }),
  )
  const remove = useMutation(
    api.webhooks.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(m['dashboard.webhooks.webhookDeleted'](), {
          description: m['dashboard.webhooks.nothingIsPostedTo2'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.webhooks.webhookNotDeleted']()),
    }),
  )
  const test = useMutation(
    api.webhooks.test.mutationOptions({
      onSuccess: (delivery) => {
        void refresh()
        if (delivery.state === DASHBOARD_DELIVERY_STATES.DELIVERED) {
          toast.success(m['dashboard.webhooks.testEventDelivered'](), {
            description: m['dashboard.webhooks.theEndpointAnswered']({ status: delivery.status }),
          })
          return
        }
        toast.error(m['dashboard.webhooks.testEventNotDelivered'](), {
          description: delivery.status
            ? m['dashboard.webhooks.theEndpointAnswered2']({ status: delivery.status })
            : m['dashboard.webhooks.theEndpointDidNot'](),
        })
      },
      onError: dashboardFailed(m['dashboard.webhooks.testEventNotSent']()),
    }),
  )
  const narrowed = Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.WEBHOOKS]?.()}
      description={DASHBOARD_WEBHOOKS_DESCRIPTION()}
      contentLabel={m['dashboard.webhooks.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.WEBHOOKS}
            data-demo="add-webhook"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_WEBHOOKS_SEARCH_LABEL()}
            placeholder={DASHBOARD_WEBHOOKS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['dashboard.webhooks.status']()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={webhookStatusFilters}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(webhookRowOf)}
          columns={[
            ...DASHBOARD_WEBHOOK_COLUMNS(),
            dashboardActionsColumn<DashboardWebhook>((row) => {
              const enabled = row.status === DASHBOARD_WEBHOOK_STATUSES.ENABLED
              return (
                <DashboardRowMenu
                  label={m['dashboard.webhooks.actionsFor']({ url: row.url })}
                  actions={[
                    {
                      id: 'test',
                      label: m['dashboard.webhooks.sendTestEvent'](),
                      icon: PaperPlaneTilt,
                      onSelect: () => test.mutate({ id: row.id }),
                    },
                    {
                      id: 'deliveries',
                      label: m['dashboard.webhooks.seeDeliveries'](),
                      icon: ListChecks,
                      onSelect: () => setWatching(row),
                    },
                    {
                      id: 'events',
                      label: DASHBOARD_WEBHOOK_EVENTS_ACTION(),
                      icon: Funnel,
                      onSelect: () => setTuning(row),
                    },
                    {
                      id: 'toggle',
                      label: enabled
                        ? m['dashboard.webhooks.switchOff']()
                        : m['dashboard.webhooks.switchOn'](),
                      icon: enabled ? Pause : Play,
                      onSelect: () =>
                        update.mutate({
                          id: row.id,
                          status: enabled
                            ? DASHBOARD_WEBHOOK_STATUSES.DISABLED
                            : DASHBOARD_WEBHOOK_STATUSES.ENABLED,
                        }),
                    },
                    {
                      id: 'delete',
                      label: m['dashboard.webhooks.delete'](),
                      icon: Trash,
                      destructive: true,
                      onSelect: () => setRemoving(row),
                    },
                  ]}
                />
              )
            }),
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={dashboardEmpty(DASHBOARD_SCREENS.WEBHOOKS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.webhooks.webhooks']()}
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_WEBHOOK_ADD_TITLE()}
        description={DASHBOARD_WEBHOOK_ADD_DESCRIPTION()}
        fields={webhookFields}
        submitLabel={DASHBOARD_WEBHOOK_ADD_TITLE()}
        onCreate={(values) =>
          create.mutateAsync({
            url: values.url ?? '',
            events: DASHBOARD_WEBHOOK_EVENT_SETS[values.events ?? ''],
            format: dashboardFilterOf(values.format ?? '', valuesOf(DASHBOARD_WEBHOOK_FORMATS)),
            secret:
              values.format === DASHBOARD_WEBHOOK_FORMATS.RESEND && values.secret?.trim()
                ? values.secret.trim()
                : undefined,
          })
        }
      />

      <DashboardSecretDialog
        open={secret !== null}
        onOpenChange={(open) => {
          if (!open) setSecret(null)
        }}
        frameTitle={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.WEBHOOKS]?.()}
        title={DASHBOARD_WEBHOOK_SECRET_TITLE()}
        description={DASHBOARD_WEBHOOK_SECRET_DESCRIPTION()}
        name={DASHBOARD_WEBHOOK_SECRET_TITLE()}
        value={secret ?? ''}
        notice={DASHBOARD_WEBHOOK_SECRET_NOTICE()}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.webhooks.deleteThisWebhook']()}
        description={m['dashboard.webhooks.nothingIsPostedTo3']({
          url: removing?.url ?? m['dashboard.webhooks.it'](),
        })}
        actionLabel={m['dashboard.webhooks.deleteWebhook']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
      <DashboardCreateDialog
        open={tuning !== null}
        onOpenChange={(open) => {
          if (!open) setTuning(null)
        }}
        title={DASHBOARD_WEBHOOK_EVENTS_TITLE()}
        description={webhookEventsDescriptionOf(tunedEvents)}
        fields={webhookEventFieldsOf(tunedEvents, untracked)}
        submitLabel={DASHBOARD_WEBHOOK_EVENTS_SUBMIT()}
        onCreate={(values) =>
          tuning
            ? retune.mutateAsync({
                id: tuning.id,
                events: DASHBOARD_WEBHOOK_EVENT_SETS[values.events ?? ''],
              })
            : undefined
        }
      />
      <DashboardWebhookDeliveries webhook={watching} onClose={() => setWatching(null)} />
    </ShellPage>
  )
}
