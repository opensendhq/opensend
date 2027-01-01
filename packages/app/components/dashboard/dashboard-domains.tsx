import {
  DASHBOARD_DOMAIN_ADD_DESCRIPTION,
  DASHBOARD_DOMAIN_ADD_TITLE,
  DASHBOARD_DOMAINS_DESCRIPTION,
  DASHBOARD_DOMAINS_REGION_LABEL,
  DASHBOARD_DOMAINS_SEARCH_LABEL,
  DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER,
  DASHBOARD_DOMAINS_STATUS_LABEL,
  DASHBOARD_DNS_CONNECTIONS_OPEN,
  DASHBOARD_DOMAIN_CHECK_AGAIN,
  dashboardDomainAddOwn,
  dashboardDomainAddOwnerOnly,
  dashboardDomainRemoval,
} from '@/constants/dashboard-domain-copy'
import {
  DASHBOARD_DOMAIN_FIELDS,
  DASHBOARD_DOMAIN_NAME_FIELD,
  DASHBOARD_REGION_COLUMN,
  DASHBOARD_DOMAIN_STATUS_FILTERS,
  DASHBOARD_REGION_FILTERS,
} from '@/constants/dashboard-domain-lists'
import { DASHBOARD_DOMAIN_COLUMNS, DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_DOMAIN_STATUSES, DASHBOARD_REGIONS } from '@repo/api/constants/dashboard-sets'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardDnsConnections } from '@/components/dashboard/dashboard-dns-connections'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { useDashboardDomainActions } from '@/hooks/use-dashboard-domain-actions'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { ArrowsClockwise, GlobeSimple, Trash } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import type { DashboardDomainItem } from '@/types/interfaces/dashboard'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { domainRowOf } from '@/lib/dashboard-domain-rows'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { domainReasonOf } from '@/lib/dashboard-domain-rows'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { domainPace } from '@/lib/dashboard-live'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardDomains() {
  const domainStatusFilters = useMemo(() => DASHBOARD_DOMAIN_STATUS_FILTERS(), [])
  const regionFilters = useMemo(() => DASHBOARD_REGION_FILTERS(), [])
  const domainFields = useMemo(() => DASHBOARD_DOMAIN_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const way = useDashboardServerWay()
  const writer = way?.writer ?? null
  const isOwner = useDashboardServer().data?.owner === true
  const hasRegions = way === null
  const domainColumns = useMemo(
    () => DASHBOARD_DOMAIN_COLUMNS().filter(({ id }) => hasRegions || id !== DASHBOARD_REGION_COLUMN),
    [hasRegions],
  )
  const [connecting, setConnecting] = useState(false)
  const [removing, setRemoving] = useState<DashboardDomainItem | null>(null)
  const actions = useDashboardDomainActions({ onRemoved: () => setRemoving(null) })
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_DOMAIN_STATUS_FILTERS().map((option) => option.value),
  )
  const [region, setRegion] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.REGION,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_REGION_FILTERS().map((option) => option.value),
  )
  const wantedRegion = hasRegions
    ? dashboardFilterOf(region, valuesOf(DASHBOARD_REGIONS))
    : undefined
  const exporter = useDashboardExport(DASHBOARD_SCREENS.DOMAINS, (window) =>
    queryClient.query(
      api.domains.list.queryOptions({
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_DOMAIN_STATUSES)),
        region: wantedRegion,
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.domains.list.queryOptions(
      {
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_DOMAIN_STATUSES)),
        region: wantedRegion,
        ...rows.window,
      },
      {
        placeholderData: keepPreviousData,
        refetchInterval: (query) =>
          domainPace((query.state.data?.data ?? []).map((row) => row.status)),
      },
    ),
  )
  const create = useMutation(
    api.domains.create.mutationOptions({
      onSuccess: (domain) => {
        void queryClient.invalidateQueries(api.domains.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        if (domain.status === DASHBOARD_DOMAIN_STATUSES.FAILED) {
          toast.warning(m['dashboard.domain.cannotSend'](), {
            description:
              domainReasonOf(way, domain.events) || m['dashboard.domain.someRecordsHaveNot'](),
          })
          return
        }
        toast.success(m['dashboard.domains.domainAdded'](), {
          description:
            domain.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED
              ? m['dashboard.domain.canSendNow']({ name: domain.name })
              : writer === null
                ? m['dashboard.domains.publishTheDnsRecords']({ name: domain.name })
                : m['dashboard.domains.recordsComing']({ name: writer }),
        })
      },
      onError: dashboardFailed(m['dashboard.domains.domainNotAdded']()),
    }),
  )
  const narrowed =
    Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL || wantedRegion !== undefined

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.DOMAINS]?.()}
      description={DASHBOARD_DOMAINS_DESCRIPTION()}
      contentLabel={m['dashboard.domains.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter}>
            {way === null ? (
              <MenuActionItem
                icon={GlobeSimple}
                label={DASHBOARD_DNS_CONNECTIONS_OPEN()}
                onSelect={() => setConnecting(true)}
              />
            ) : null}
          </DashboardExportMenu>
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.DOMAINS}
            data-demo="add-domain"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_DOMAINS_SEARCH_LABEL()}
            placeholder={DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={DASHBOARD_DOMAINS_STATUS_LABEL()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={domainStatusFilters}
          />
          {hasRegions ? (
            <DashboardFilterSelect
              label={DASHBOARD_DOMAINS_REGION_LABEL()}
              value={region}
              onValueChange={rows.first(setRegion)}
              options={regionFilters}
            />
          ) : null}
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(domainRowOf)}
          columns={[
            ...domainColumns,
            dashboardActionsColumn<DashboardDomainItem>((row) => (
              <DashboardRowMenu
                label={m['dashboard.domains.actionsFor']({ name: row.name })}
                actions={[
                  {
                    id: 'check',
                    label: DASHBOARD_DOMAIN_CHECK_AGAIN(),
                    icon: ArrowsClockwise,
                    onSelect: () => actions.check(row.id),
                  },
                  {
                    id: 'delete',
                    label: m['dashboard.domain.deleteDomain'](),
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
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.DOMAIN, row.id)}
          rowLabel={(row) => row.name}
          empty={dashboardEmpty(DASHBOARD_SCREENS.DOMAINS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.domains.domains']()}
        />
      </div>

      <DashboardDnsConnections open={connecting} onOpenChange={setConnecting} />
      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.domain.delete']({
          value: removing?.name ?? m['dashboard.domain.thisDomain'](),
        })}
        description={dashboardDomainRemoval(removing?.receives === true)}
        actionLabel={m['dashboard.domain.deleteDomain2']()}
        busy={actions.deleting}
        onConfirm={() => {
          if (removing) actions.remove(removing.id)
        }}
      />
      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_DOMAIN_ADD_TITLE()}
        description={
          writer === null
            ? DASHBOARD_DOMAIN_ADD_DESCRIPTION()
            : isOwner
              ? dashboardDomainAddOwn(writer)
              : dashboardDomainAddOwnerOnly(writer)
        }
        fields={hasRegions ? domainFields : [DASHBOARD_DOMAIN_NAME_FIELD()]}
        submitLabel={DASHBOARD_DOMAIN_ADD_TITLE()}
        onCreate={(values) =>
          create.mutateAsync({
            name: values.domain ?? '',
            region: dashboardFilterOf(values.region ?? '', valuesOf(DASHBOARD_REGIONS)),
          })
        }
      />
    </ShellPage>
  )
}
