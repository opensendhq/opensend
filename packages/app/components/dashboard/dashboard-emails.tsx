import {
  DASHBOARD_EMAIL_SEND_DESCRIPTION,
  DASHBOARD_EMAIL_SEND_TITLE,
  DASHBOARD_EMAIL_UNSENT_TITLE,
  DASHBOARD_EMAILS_DESCRIPTION,
  DASHBOARD_EMAILS_MODE_LABEL,
  DASHBOARD_EMAILS_SEARCH_LABEL,
  DASHBOARD_EMAILS_SEARCH_PLACEHOLDER,
  DASHBOARD_EMAIL_CANCEL,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_PAIR_LINES,
  DASHBOARD_PAIR_LIST,
  dashboardAddresses,
  dashboardEmpty,
  dashboardMomentOf,
  dashboardPairs,
} from '@/constants/dashboard-lists'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_TEMPLATE_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_DEFAULT_STATUS,
  DASHBOARD_EMAIL_MODES,
  DASHBOARD_SCREENS,
  DASHBOARD_STATUSES,
  dashboardPath,
} from '@/constants/dashboard'
import {
  DASHBOARD_EMAIL_RANGE,
  DASHBOARD_EMAIL_TIME,
  DASHBOARD_LIST_LIMIT,
} from '@/constants/dashboard-list-windows'
import {
  DASHBOARD_EMAIL_ATTACHMENTS_FIELD,
  DASHBOARD_EMAIL_TOPIC_FIELD,
} from '@/constants/dashboard-email-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { dashboardFilterOf, dashboardWindowOf } from '@/lib/dashboard-filters'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboardEmailCancel } from '@/hooks/use-dashboard-email-cancel'
import type { DesignSystemEmailRow } from '@/types/interfaces/design-system'
import { DESIGN_SYSTEM_EMAIL_COLUMNS } from '@/constants/design-system-data'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { dashboardFailed, emailQueued } from '@/lib/dashboard-toasts'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { emailSendFields } from '@/lib/dashboard-email-fields'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { dashboardAttachmentsOf } from '@/lib/dashboard-files'
import { useDashboardTime } from '@/hooks/use-dashboard-time'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { emailRowOf } from '@/lib/dashboard-email-rows'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { Prohibit } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'

export function DashboardEmails() {
  const designSystemEmailColumns = useMemo(() => DESIGN_SYSTEM_EMAIL_COLUMNS(), [])
  const statuses = useMemo(() => DASHBOARD_STATUSES(), [])
  const emailModes = useMemo(() => DASHBOARD_EMAIL_MODES(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const [cancelling, setCancelling] = useState<DesignSystemEmailRow | null>(null)
  const cancel = useDashboardEmailCancel({ onDone: () => setCancelling(null) })
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_DEFAULT_STATUS,
    DASHBOARD_STATUSES().map((option) => option.value),
  )
  const [time, setTime] = useDashboardTime(DASHBOARD_EMAIL_TIME)
  const [kind, setKind] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.MODE,
    DASHBOARD_DEFAULT_STATUS,
    DASHBOARD_EMAIL_MODES().map((option) => option.value),
  )
  const picked = dashboardFilterOf(status, valuesOf(DASHBOARD_EMAIL_STATUSES))
  const mode = dashboardFilterOf(kind, valuesOf(DASHBOARD_MODES))
  const exporter = useDashboardExport(DASHBOARD_SCREENS.EMAILS, (window) =>
    queryClient.query(
      api.emails.list.queryOptions({
        q: rows.search,
        status: picked,
        mode,
        ...dashboardWindowOf(time),
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.emails.list.queryOptions(
      { q: rows.search, status: picked, mode, ...dashboardWindowOf(time), ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const senders = useQuery(
    api.domains.list.queryOptions({ status: DASHBOARD_DOMAIN_STATUSES.VERIFIED, limit: 1 }),
  )
  const templates = useQuery(
    api.templates.list.queryOptions(
      { status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED, limit: DASHBOARD_LIST_LIMIT },
      { enabled: creating },
    ),
  )
  const topics = useQuery(
    api.topics.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }, { enabled: creating }),
  )
  const send = useMutation(
    api.emails.send.mutationOptions({
      onSuccess: (email) => {
        void queryClient.invalidateQueries(api.emails.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        void queryClient.invalidateQueries(api.metrics.pathFilter())
        emailQueued(
          email,
          m['dashboard.emails.itGoesToFrom']({ to: email.to.join(', '), from: email.from }),
        )
      },
      onError: dashboardFailed(DASHBOARD_EMAIL_UNSENT_TITLE()),
    }),
  )
  const domain = senders.data?.data[0]?.name
  const narrowed =
    Boolean(rows.search) ||
    picked !== undefined ||
    mode !== undefined ||
    time.range !== DASHBOARD_EMAIL_RANGE

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.EMAILS]?.()}
      description={DASHBOARD_EMAILS_DESCRIPTION()}
      contentLabel={m['dashboard.emails.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.EMAILS}
            data-demo="send-email"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_EMAILS_SEARCH_LABEL()}
            placeholder={DASHBOARD_EMAILS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardEmailKindFilter value={DASHBOARD_SCREENS.EMAILS} />
          <DashboardFilterSelect
            label={m['dashboard.emails.status']()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={statuses}
          />
          <span className="contents" data-demo="email-mode">
            <DashboardFilterSelect
              label={DASHBOARD_EMAILS_MODE_LABEL()}
              value={kind}
              onValueChange={rows.first(setKind)}
              options={emailModes}
            />
          </span>
          <TimeRangeFilter
            label={m['dashboard.emails.dates']()}
            text={TIME_RANGE_LABELS()[time.range]}
            value={time}
            onChange={rows.first(setTime)}
            defaultRange={DASHBOARD_EMAIL_RANGE}
          />
        </>
      }
    >
      <div className="grid gap-3" data-demo="email-list">
        <DataTable
          items={list.data?.data.map(emailRowOf)}
          columns={[
            ...designSystemEmailColumns,
            dashboardActionsColumn<DesignSystemEmailRow>((row) =>
              row.scheduled ? (
                <DashboardRowMenu
                  label={m['dashboard.emails.actionsFor']({ subject: row.subject })}
                  actions={[
                    {
                      id: 'cancel',
                      label: DASHBOARD_EMAIL_CANCEL(),
                      icon: Prohibit,
                      destructive: true,
                      onSelect: () => setCancelling(row),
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
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.EMAIL, row.id)}
          rowLabel={(row) => `${row.to}, ${row.subject}`}
          empty={dashboardEmpty(DASHBOARD_SCREENS.EMAILS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.emails.emails']()}
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_EMAIL_SEND_TITLE()}
        description={DASHBOARD_EMAIL_SEND_DESCRIPTION()}
        fields={emailSendFields(domain, templates.data?.data ?? [], topics.data?.data ?? [])}
        submitLabel={DASHBOARD_EMAIL_SEND_TITLE()}
        onCreate={async (values, files) =>
          send.mutateAsync({
            from: values.from ?? '',
            to: values.to ?? '',
            subject: values.subject || undefined,
            text: values.text || undefined,
            cc: dashboardAddresses(values.cc),
            bcc: dashboardAddresses(values.bcc),
            replyTo: values.replyTo || undefined,
            template: values.template
              ? {
                  id: values.template,
                  variables: dashboardPairs(values.variables, DASHBOARD_PAIR_LINES),
                }
              : undefined,
            tags: dashboardPairs(values.tags, DASHBOARD_PAIR_LIST),
            attachments: await dashboardAttachmentsOf(files[DASHBOARD_EMAIL_ATTACHMENTS_FIELD]),
            scheduledAt: dashboardMomentOf(values.scheduledAt),
            topicId: values[DASHBOARD_EMAIL_TOPIC_FIELD().id] || undefined,
          })
        }
      />
      <DashboardRemoveDialog
        open={cancelling !== null}
        onOpenChange={(open) => {
          if (!open) setCancelling(null)
        }}
        title={m['dashboard.email.cancelThisEmail']()}
        description={m['dashboard.email.itIsTakenOff']()}
        actionLabel={DASHBOARD_EMAIL_CANCEL()}
        cancelLabel={m['dashboard.email.keepIt']()}
        busy={cancel.busy}
        onConfirm={() => {
          if (cancelling) cancel.run(cancelling.id)
        }}
      />
    </ShellPage>
  )
}
