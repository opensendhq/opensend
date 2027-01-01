import {
  DASHBOARD_DOMAIN_CHECK_AGAIN,
  DASHBOARD_DOMAIN_DESCRIPTION,
  DASHBOARD_DOMAIN_EYEBROW,
  DASHBOARD_DOMAIN_NO_RECORDS,
  DASHBOARD_DOMAIN_RECORDS_DESCRIPTION,
  DASHBOARD_DOMAIN_RECORDS_EMPTY,
  DASHBOARD_DOMAIN_RECORDS_MISSING,
  DASHBOARD_DOMAIN_RECORDS_RECEIVING,
  DASHBOARD_DOMAIN_RECORDS_TITLE,
  DASHBOARD_DOMAIN_CLICK_TRACKING,
  DASHBOARD_DOMAIN_CLICK_TRACKING_HINT,
  DASHBOARD_DOMAIN_OPEN_TRACKING,
  DASHBOARD_DOMAIN_OPEN_TRACKING_HINT,
  DASHBOARD_DOMAIN_TITLE_CLASS,
  DASHBOARD_DOMAIN_TRACKING_DESCRIPTION,
  DASHBOARD_DOMAIN_TRACKING_TITLE,
  DASHBOARD_DNS_RESULT_TITLE,
  DASHBOARD_RECEIVING_RESULT_TITLE,
  dashboardDomainRemoval,
  dashboardOwnRecords,
  dashboardTrackingOff,
} from '@/constants/dashboard-domain-copy'
import {
  DASHBOARD_DOMAIN_LOOKS,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_PAGE_STACK_CLASS,
} from '@/constants/dashboard-live'
import { DASHBOARD_DOMAIN_TABS, dashboardDomainTabItems } from '@/constants/dashboard-domain-tabs'
import { DASHBOARD_RECORD_COLUMNS, DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardDomainPublished } from '@/components/dashboard/dashboard-domain-published'
import { DashboardDomainPublish } from '@/components/dashboard/dashboard-domain-publish'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardDomainDns } from '@/components/dashboard/dashboard-domain-dns'
import { useDashboardDomainActions } from '@/hooks/use-dashboard-domain-actions'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_DNS_STATES } from '@repo/api/constants/dashboard-dns'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DashboardApiDomainPublish } from '@/types/types/dashboard-dns'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import {
  domainEventOf,
  domainReasonOf,
  domainReceives,
  publishStuck,
  recordRowOf,
} from '@/lib/dashboard-domain-rows'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { useDashboardUntracked } from '@/hooks/use-dashboard-untracked'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { ArrowsClockwise, Info, Trash, Warning } from '@phosphor-icons/react'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { DataTable } from '@repo/ui/components/data-table'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { dashboardFailed, dashboardFailureText } from '@/lib/dashboard-toasts'
import { useDashboardDomainDns } from '@/hooks/use-dashboard-domain-dns'
import { DASHBOARD_RETRY_LABEL } from '@/constants/dashboard-live'
import { Timeline } from '@repo/ui/components/timeline'
import { m } from '@repo/messages/paraglide/messages'
import { useNavigate, useParams } from 'react-router'
import { Switch } from '@repo/ui/components/switch'
import { Notice } from '@repo/ui/components/notice'
import { Button } from '@repo/ui/components/button'
import { valuesOf } from '@repo/api/constants/sets'
import { Badge } from '@repo/ui/components/badge'
import { domainPace } from '@/lib/dashboard-live'
import { wantedValue } from '@/lib/wanted-value'
import { useMemo, useState } from 'react'

export function DashboardDomain() {
  const recordColumns = useMemo(() => DASHBOARD_RECORD_COLUMNS(), [])
  const { id = '' } = useParams()
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const untracked = useDashboardUntracked()
  const way = useDashboardServerWay()
  const receiver = way?.receiver ?? null
  const writer = way?.writer ?? null
  const dns = useDashboardDomainDns(id)
  const domainTabItems = useMemo(() => dashboardDomainTabItems(id), [id])
  const [chosen] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.TAB,
    DASHBOARD_DOMAIN_TABS.DNS,
    valuesOf(DASHBOARD_DOMAIN_TABS),
  )
  const tab =
    valuesOf(DASHBOARD_DOMAIN_TABS).find((entry) => entry === chosen) ?? DASHBOARD_DOMAIN_TABS.DNS
  const domain = useQuery(
    api.domains.get.queryOptions(
      { id },
      {
        refetchInterval: (query) => domainPace(query.state.data ? [query.state.data.status] : []),
      },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.domains.pathFilter())
  const actions = useDashboardDomainActions({
    onRemoved: () =>
      void navigate(dashboardPath(DASHBOARD_SCREENS.DOMAINS), { viewTransition: true }),
  })
  const update = useMutation(
    api.domains.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.domains.get.queryKey({ id }), next)
        void refresh()
      },
      onError: dashboardFailed(m['dashboard.domain.notSaved']()),
    }),
  )

  const [removing, setRemoving] = useState(false)
  const [published, setPublished] = useState<DashboardApiDomainPublish | null>(null)

  if (domain.isError && !domain.data) {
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
  const reason = domainReasonOf(way, data?.events)
  const receives = data !== undefined && domainReceives(data)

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
        <>
          <Button
            size="sm"
            variant="outline"
            data-demo="check-domain"
            disabled={!data || actions.checking}
            onClick={() => actions.check(id)}
          >
            <ArrowsClockwise />
            {DASHBOARD_DOMAIN_CHECK_AGAIN()}
          </Button>
          <MoreMenu header iconOnly busy={actions.deleting}>
            <MenuActionItem
              icon={Trash}
              label={m['dashboard.domain.deleteDomain']()}
              variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
              onSelect={() => setRemoving(true)}
            />
          </MoreMenu>
        </>
      }
      tabs={
        <PageTabs
          aria-label={m['dashboard.domainTabs.label']()}
          value={tab}
          items={domainTabItems}
        />
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        {tab === DASHBOARD_DOMAIN_TABS.DNS ? (
          <>
            {data && !settled ? (
              <Notice tone="warn" icon={Info}>
                {reason ||
                  (data.records.length === 0
                    ? DASHBOARD_DOMAIN_NO_RECORDS()
                    : DASHBOARD_DOMAIN_RECORDS_MISSING())}
              </Notice>
            ) : reason ? (
              <Notice icon={Info}>{reason}</Notice>
            ) : null}
            {data ? <DashboardDomainDns domainId={id} settled={settled} /> : null}
            {receiver !== null && dns.isError && !dns.data ? (
              <Notice tone="warn" icon={Warning}>
                <span className="min-w-0 flex-1 basis-56">
                  {m['dashboard.domain.receivingNotRead']({
                    reason: dashboardFailureText(dns.error),
                  })}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={dns.isFetching}
                  onClick={() => void dns.refetch()}
                >
                  {DASHBOARD_RETRY_LABEL()}
                </Button>
              </Notice>
            ) : null}
            <div data-demo="dns-records">
              <SectionHeading
                title={DASHBOARD_DOMAIN_RECORDS_TITLE()}
                description={
                  writer !== null
                    ? dashboardOwnRecords(
                        writer,
                        receives || dns.data?.state === DASHBOARD_DNS_STATES.READY,
                      )
                    : receiver !== null && dns.data?.state === DASHBOARD_DNS_STATES.UNMANAGED
                      ? DASHBOARD_DOMAIN_RECORDS_RECEIVING()
                      : DASHBOARD_DOMAIN_RECORDS_DESCRIPTION()
                }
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
            {published && (receiver === null || publishStuck(published)) ? (
              <DashboardDomainPublished
                answer={published}
                title={
                  receiver === null
                    ? DASHBOARD_DNS_RESULT_TITLE()
                    : DASHBOARD_RECEIVING_RESULT_TITLE()
                }
              />
            ) : null}
          </>
        ) : null}
        {tab === DASHBOARD_DOMAIN_TABS.SETTINGS ? (
          <>
            <SettingsSection
              title={DASHBOARD_DOMAIN_TRACKING_TITLE()}
              description={
                untracked === null
                  ? DASHBOARD_DOMAIN_TRACKING_DESCRIPTION()
                  : dashboardTrackingOff(untracked)
              }
              className="mb-0"
            >
              <SettingsRow
                label={DASHBOARD_DOMAIN_OPEN_TRACKING()}
                hint={DASHBOARD_DOMAIN_OPEN_TRACKING_HINT()}
                action={
                  <Switch
                    data-demo="open-tracking"
                    checked={wantedValue(update, 'openTracking', data?.openTracking ?? false)}
                    disabled={!data || update.isPending || untracked !== null}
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
                    checked={wantedValue(update, 'clickTracking', data?.clickTracking ?? false)}
                    disabled={!data || update.isPending || untracked !== null}
                    onCheckedChange={(clickTracking) => update.mutate({ id, clickTracking })}
                    aria-label={DASHBOARD_DOMAIN_CLICK_TRACKING()}
                  />
                }
              />
            </SettingsSection>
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
                    disabled={!data || actions.deleting}
                    onClick={() => setRemoving(true)}
                  >
                    <Trash />
                    {m['dashboard.domain.deleteDomain']()}
                  </Button>
                }
              />
            </SettingsSection>
          </>
        ) : null}
        {tab === DASHBOARD_DOMAIN_TABS.HISTORY ? (
          <div className="bg-card rounded-surface border p-5">
            <Timeline items={(data?.events ?? []).map(domainEventOf).reverse()} />
          </div>
        ) : null}
      </div>
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={m['dashboard.domain.delete']({
          value: data?.name ?? m['dashboard.domain.thisDomain'](),
        })}
        description={dashboardDomainRemoval(receives)}
        actionLabel={m['dashboard.domain.deleteDomain2']()}
        busy={actions.deleting}
        onConfirm={() => actions.remove(id)}
      />
    </ShellPage>
  )
}
