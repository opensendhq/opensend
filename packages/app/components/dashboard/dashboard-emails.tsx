import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import {
  DASHBOARD_EMAIL_ATTACHMENTS_FIELD,
  DASHBOARD_EMAIL_DEFAULT_SENDER,
  DASHBOARD_EMAIL_FIELDS,
  DASHBOARD_EMAIL_FROM_FIELD,
  DASHBOARD_EMAIL_RANGE,
  DASHBOARD_EMAIL_TEMPLATE_FIELD,
  DASHBOARD_EMAIL_TEMPLATE_NONE,
  DASHBOARD_EMAIL_TIME,
  DASHBOARD_PAIR_LINES,
  DASHBOARD_PAIR_LIST,
  dashboardAddresses,
  dashboardEmpty,
  dashboardMomentOf,
  dashboardPairs,
} from '@/constants/dashboard-lists'
import {
  DASHBOARD_DEFAULT_STATUS,
  DASHBOARD_EMAIL_MODES,
  DASHBOARD_SCREENS,
  DASHBOARD_STATUSES,
  dashboardPath,
} from '@/constants/dashboard'
import {
  DASHBOARD_EMAIL_SEND_DESCRIPTION,
  DASHBOARD_EMAIL_SEND_TITLE,
  DASHBOARD_EMAILS_DESCRIPTION,
  DASHBOARD_EMAILS_SEARCH_LABEL,
  DASHBOARD_EMAILS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-mail-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_TEMPLATE_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { dashboardFilterOf, dashboardWindowOf, emailRowOf } from '@/lib/dashboard-rows'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DASHBOARD_LIST_LIMIT, DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DESIGN_SYSTEM_EMAIL_COLUMNS } from '@/constants/design-system-data'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/analytics'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardAttachmentsOf } from '@/lib/dashboard-files'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardEmails() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useState(DASHBOARD_DEFAULT_STATUS)
  const [time, setTime] = useState(DASHBOARD_EMAIL_TIME)
  const [kind, setKind] = useState(DASHBOARD_DEFAULT_STATUS)
  const picked = dashboardFilterOf(status, valuesOf(DASHBOARD_EMAIL_STATUSES))
  const mode = dashboardFilterOf(kind, valuesOf(DASHBOARD_MODES))
  const exporter = useDashboardExport(DASHBOARD_SCREENS.EMAILS, (window) =>
    queryClient.fetchQuery(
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
  const send = useMutation(
    api.emails.send.mutationOptions({
      onSuccess: (email) => {
        void queryClient.invalidateQueries(api.emails.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        void queryClient.invalidateQueries(api.metrics.pathFilter())
        toast.success('Email queued', {
          description: `It goes to ${email.to.join(', ')} from ${email.from}.`,
        })
      },
      onError: dashboardFailed('Email not sent'),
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
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.EMAILS]}
      description={DASHBOARD_EMAILS_DESCRIPTION}
      contentLabel="Results"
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
            aria-label={DASHBOARD_EMAILS_SEARCH_LABEL}
            placeholder={DASHBOARD_EMAILS_SEARCH_PLACEHOLDER}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardEmailKindFilter value={DASHBOARD_SCREENS.EMAILS} />
          <DashboardFilterSelect
            label="Status"
            value={status}
            onValueChange={rows.first(setStatus)}
            options={DASHBOARD_STATUSES}
          />
          <DashboardFilterSelect
            label="Mode"
            value={kind}
            onValueChange={rows.first(setKind)}
            options={DASHBOARD_EMAIL_MODES}
          />
          <TimeRangeFilter
            label="Dates"
            text={TIME_RANGE_LABELS()[time.range]}
            value={time}
            onChange={rows.first(setTime)}
            defaultRange={DASHBOARD_EMAIL_RANGE}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(emailRowOf)}
          columns={DESIGN_SYSTEM_EMAIL_COLUMNS}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.EMAIL, row.id)}
          rowLabel={(row) => row.subject}
          empty={dashboardEmpty(DASHBOARD_SCREENS.EMAILS, narrowed, () => setCreating(true))}
        />
        <DashboardPager list={rows} total={list.data?.total} failed={list.isError} noun="emails" />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_EMAIL_SEND_TITLE}
        description={DASHBOARD_EMAIL_SEND_DESCRIPTION}
        fields={[
          {
            ...DASHBOARD_EMAIL_FROM_FIELD,
            initial: domain ? `${DASHBOARD_EMAIL_DEFAULT_SENDER}@${domain}` : '',
          },
          ...DASHBOARD_EMAIL_FIELDS.map((field) =>
            field.id === DASHBOARD_EMAIL_TEMPLATE_FIELD
              ? {
                  ...field,
                  options: [
                    DASHBOARD_EMAIL_TEMPLATE_NONE,
                    ...(templates.data?.data ?? []).map((template) => ({
                      value: template.id,
                      label: template.name,
                      description: template.subject,
                    })),
                  ],
                }
              : field,
          ),
        ]}
        submitLabel={DASHBOARD_EMAIL_SEND_TITLE}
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
          })
        }
      />
    </ShellPage>
  )
}
