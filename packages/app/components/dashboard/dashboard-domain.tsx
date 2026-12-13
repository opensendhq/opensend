import {
  DASHBOARD_DOMAIN_LOOKS,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_PAGE_STACK_CLASS,
} from '@/constants/dashboard-live'
import { DASHBOARD_RECORD_COLUMNS, DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DASHBOARD_DOMAIN_CHECK_AGAIN,
  DASHBOARD_DOMAIN_DESCRIPTION,
  DASHBOARD_DOMAIN_EYEBROW,
  DASHBOARD_DOMAIN_NO_RECORDS,
  DASHBOARD_DOMAIN_RECORDS_DESCRIPTION,
  DASHBOARD_DOMAIN_RECORDS_EMPTY,
  DASHBOARD_DOMAIN_RECORDS_MISSING,
  DASHBOARD_DOMAIN_RECORDS_TITLE,
  DASHBOARD_DOMAIN_CLICK_TRACKING,
  DASHBOARD_DOMAIN_CLICK_TRACKING_HINT,
  DASHBOARD_DOMAIN_OPEN_TRACKING,
  DASHBOARD_DOMAIN_OPEN_TRACKING_HINT,
  DASHBOARD_DOMAIN_TITLE_CLASS,
  DASHBOARD_DOMAIN_TRACKING_DESCRIPTION,
  DASHBOARD_DOMAIN_TRACKING_OFF,
  DASHBOARD_DOMAIN_TRACKING_TITLE,
} from '@/constants/dashboard-domain-copy'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardDomainDns } from '@/components/dashboard/dashboard-domain-dns'
import { DashboardDomainPublish } from '@/components/dashboard/dashboard-domain-publish'
import { DashboardDomainPublished } from '@/components/dashboard/dashboard-domain-published'
import type { DashboardApiDomainPublish } from '@/types/types/dashboard-dns'
import { m } from '@repo/messages/paraglide/messages'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { ArrowsClockwise, Info, Trash } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { domainEventOf, recordRowOf } from '@/lib/dashboard-rows'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Timeline } from '@repo/ui/components/timeline'
import { useDashboardUntracked } from '@/hooks/use-dashboard-untracked'
import { useNavigate, useParams } from 'react-router'
import { Switch } from '@repo/ui/components/switch'
import { Notice } from '@repo/ui/components/notice'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { domainPace } from '@/lib/dashboard-live'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardDomain() {
  const recordColumns = useMemo(() => DASHBOARD_RECORD_COLUMNS(), [])
  const { id = '' } = useParams()
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const untracked = useDashboardUntracked()
  const domain = useQuery(
    api.domains.get.queryOptions(
      { id },
      {
        refetchInterval: (query) => domainPace(query.state.data ? [query.state.data.status] : []),
      },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.domains.pathFilter())
  const verify = useMutation(
    api.domains.verify.mutationOptions({
      onSuccess: (checked) => {
        void refresh()
        const verified = checked.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED
        toast.success(
          verified ? m['dashboard.domain.domainVerified']() : m['dashboard.domain.stillPending'](),
          {
            description: verified
              ? m['dashboard.domain.canSendNow']({ name: checked.name })
              : m['dashboard.domain.someRecordsHaveNot'](),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.domain.notChecked']()),
    }),
  )
  const update = useMutation(
    api.domains.update.mutationOptions({
      onSuccess: () => void refresh(),
      onError: dashboardFailed(m['dashboard.domain.notSaved']()),
    }),
  )

  const [removing, setRemoving] = useState(false)
  const [published, setPublished] = useState<DashboardApiDomainPublish | null>(null)
  const remove = useMutation(
    api.domains.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(m['dashboard.domain.domainDeleted'](), {
          description: m['dashboard.domain.nothingCanBeSent'](),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.DOMAINS), { viewTransition: true })
      },
      onError: dashboardFailed(m['dashboard.domain.domainNotDeleted']()),
    }),
  )

  if (domain.isError) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_DOMAIN_EYEBROW()}
        description={m['dashboard.domain.thisDomainCouldNot']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.DOMAINS)}
        onRetry={() => void domain.refetch()}
      />
    )
  }

  const data = domain.data
  const look = data ? DASHBOARD_DOMAIN_LOOKS()[data.status] : null
  const settled = data?.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED

  return (
    <ShellPage
      eyebrow={DASHBOARD_DOMAIN_EYEBROW()}
      description={DASHBOARD_DOMAIN_DESCRIPTION()}
      title={
        <span className={DASHBOARD_DOMAIN_TITLE_CLASS}>
          {data?.name ?? DASHBOARD_LOADING_TITLE()}
          {look ? <Badge variant={look.badge}>{look.label}</Badge> : null}
        </span>
      }
      actions={
        <Button
          size="sm"
          variant="outline"
          data-demo="check-domain"
          disabled={!data || verify.isPending}
          onClick={() => verify.mutate({ id })}
        >
          <ArrowsClockwise />
          {DASHBOARD_DOMAIN_CHECK_AGAIN()}
        </Button>
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        {data && !settled ? (
          <Notice tone="warn" icon={Info}>
            {data.records.length === 0
              ? DASHBOARD_DOMAIN_NO_RECORDS()
              : DASHBOARD_DOMAIN_RECORDS_MISSING()}
          </Notice>
        ) : null}
        {data && !settled ? <DashboardDomainDns domainId={id} /> : null}
        <div data-demo="dns-records">
          <SectionHeading
            title={DASHBOARD_DOMAIN_RECORDS_TITLE()}
            description={DASHBOARD_DOMAIN_RECORDS_DESCRIPTION()}
            action={<DashboardDomainPublish domainId={id} onPublished={setPublished} />}
          />
          <DataTable
            items={data?.records.map(recordRowOf)}
            columns={recordColumns}
            itemKey={(row) => row.id}
            isLoading={domain.isPending}
            empty={{ title: DASHBOARD_DOMAIN_RECORDS_EMPTY() }}
          />
        </div>
        {published ? <DashboardDomainPublished answer={published} /> : null}
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <SettingsSection
            title={DASHBOARD_DOMAIN_TRACKING_TITLE()}
            description={
              untracked ? DASHBOARD_DOMAIN_TRACKING_OFF() : DASHBOARD_DOMAIN_TRACKING_DESCRIPTION()
            }
            className="mb-0"
          >
            <SettingsRow
              label={DASHBOARD_DOMAIN_OPEN_TRACKING()}
              hint={DASHBOARD_DOMAIN_OPEN_TRACKING_HINT()}
              action={
                <Switch
                  data-demo="open-tracking"
                  checked={data?.openTracking ?? false}
                  disabled={!data || update.isPending || untracked}
                  onCheckedChange={(openTracking) => update.mutate({ id, openTracking })}
                  aria-label={DASHBOARD_DOMAIN_OPEN_TRACKING()}
                />
              }
            />
            <SettingsRow
              label={DASHBOARD_DOMAIN_CLICK_TRACKING()}
              hint={DASHBOARD_DOMAIN_CLICK_TRACKING_HINT()}
              action={
                <Switch
                  data-demo="click-tracking"
                  checked={data?.clickTracking ?? false}
                  disabled={!data || update.isPending || untracked}
                  onCheckedChange={(clickTracking) => update.mutate({ id, clickTracking })}
                  aria-label={DASHBOARD_DOMAIN_CLICK_TRACKING()}
                />
              }
            />
          </SettingsSection>
          <div>
            <SectionHeading title={m['dashboard.domain.history']()} />
            <div className="bg-card rounded-surface border p-5">
              <Timeline items={(data?.events ?? []).map(domainEventOf).reverse()} />
            </div>
          </div>
        </div>
        <SettingsSection title={m['dashboard.domain.dangerZone']()} className="mb-0">
          <SettingsRow
            label={m['dashboard.domain.deleteThisDomain']()}
            hint={m['dashboard.domain.sendingFromItStops']()}
            action={
              <Button
                type="button"
                size="sm"
                variant="destructiveOutline"
                data-demo="delete-domain"
                disabled={!data || remove.isPending}
                onClick={() => setRemoving(true)}
              >
                <Trash />
                {m['dashboard.domain.deleteDomain']()}
              </Button>
            }
          />
        </SettingsSection>
      </div>
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={m['dashboard.domain.delete']({
          value: data?.name ?? m['dashboard.domain.thisDomain'](),
        })}
        description={m['dashboard.domain.sendingFromItStops2']()}
        actionLabel={m['dashboard.domain.deleteDomain2']()}
        busy={remove.isPending}
        onConfirm={() => remove.mutate({ id })}
      />
    </ShellPage>
  )
}
