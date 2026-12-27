import {
  DASHBOARD_API_KEY_CREATE_DESCRIPTION,
  DASHBOARD_API_KEY_CREATE_SUBMIT,
  DASHBOARD_API_KEY_CREATE_TITLE,
  DASHBOARD_API_KEY_ONE_DOMAIN_HINT,
  DASHBOARD_API_KEY_REVOKE,
  DASHBOARD_API_KEY_REVOKE_ACTION,
  DASHBOARD_API_KEY_REVOKE_DESCRIPTION,
  DASHBOARD_API_KEY_SHOWN_DESCRIPTION,
  DASHBOARD_API_KEY_SHOWN_NAME,
  DASHBOARD_API_KEY_SHOWN_NOTICE,
  DASHBOARD_API_KEY_SHOWN_TITLE,
  DASHBOARD_API_KEY_UNNAMED,
  DASHBOARD_API_KEYS_DESCRIPTION,
  DASHBOARD_API_KEYS_PERMISSION_LABEL,
  DASHBOARD_API_KEYS_SEARCH_LABEL,
  DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER,
  dashboardApiKeyActionsLabel,
  dashboardApiKeyRevokeTitle,
} from '@/constants/dashboard-api-key-copy'
import {
  DASHBOARD_ALL_DOMAINS_VALUE,
  DASHBOARD_DEFAULT_PERMISSION,
  DASHBOARD_KEY_COLUMNS,
  DASHBOARD_SCREENS,
} from '@/constants/dashboard'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_LOG_PARAMS,
  DASHBOARD_LOG_VIEW_LOGS,
  dashboardLogsHref,
} from '@/constants/dashboard-logs'
import {
  DASHBOARD_CREATE_CANCEL,
  DASHBOARD_FILTER_ALL,
  dashboardEmpty,
} from '@/constants/dashboard-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardApiKeyFields } from '@/components/dashboard/dashboard-api-key-fields'
import { DashboardApiKeyEnroll } from '@/components/dashboard/dashboard-api-key-enroll'
import { DashboardSecretDialog } from '@/components/dashboard/dashboard-secret-dialog'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_PERMISSION_FILTERS } from '@/constants/dashboard-key-lists'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { Key, ListMagnifyingGlass, Trash } from '@phosphor-icons/react'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import type { DashboardKey } from '@/types/interfaces/dashboard'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { valuesOf } from '@repo/api/constants/sets'
import { keyRowOf } from '@/lib/dashboard-key-rows'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useMemo, useState } from 'react'

export function DashboardApiKeys() {
  const permissionFilters = useMemo(() => DASHBOARD_PERMISSION_FILTERS(), [])
  const navigate = useNavigate()
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [filter, setFilter] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.ACCESS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_PERMISSION_FILTERS().map((option) => option.value),
  )
  const [name, setName] = useState('')
  const [permission, setPermission] = useState(DASHBOARD_DEFAULT_PERMISSION)
  const [domain, setDomain] = useState(DASHBOARD_ALL_DOMAINS_VALUE)
  const [token, setToken] = useState<string | null>(null)
  const [revoking, setRevoking] = useState<DashboardKey | null>(null)
  const [enrolling, setEnrolling] = useState(false)

  useResetOnOpen(creating, () => {
    setName('')
    setPermission(DASHBOARD_DEFAULT_PERMISSION)
    setDomain(DASHBOARD_ALL_DOMAINS_VALUE)
  })

  const domains = useQuery(
    api.domains.list.queryOptions(
      { status: DASHBOARD_DOMAIN_STATUSES.VERIFIED, limit: DASHBOARD_LIST_LIMIT },
      { enabled: creating },
    ),
  )
  const sendingOnly = permission === DASHBOARD_KEY_ACCESS.SENDING
  const access = dashboardFilterOf(filter, valuesOf(DASHBOARD_KEY_ACCESS))
  const mode = access ? DASHBOARD_MODES.LIVE : dashboardFilterOf(filter, [DASHBOARD_MODES.TEST])

  const exporter = useDashboardExport(DASHBOARD_SCREENS.API_KEYS, (window) =>
    queryClient.query(
      api.apiKeys.list.queryOptions({
        q: rows.search,
        access,
        mode,
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.apiKeys.list.queryOptions(
      {
        q: rows.search,
        access,
        mode,
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () => queryClient.invalidateQueries(api.apiKeys.pathFilter())
  const create = useMutation(
    api.apiKeys.create.mutationOptions({
      onSuccess: (key) => {
        void refresh()
        setCreating(false)
        setToken(key.token)
      },
      onError: dashboardFailed(m['dashboard.apiKeys.keyNotCreated']()),
    }),
  )
  const revoke = useMutation(
    api.apiKeys.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(m['dashboard.apiKeys.keyRevoked'](), {
          description: m['dashboard.apiKeys.requestsThatUseIt'](),
        })
        setRevoking(null)
      },
      onError: dashboardFailed(m['dashboard.apiKeys.keyNotRevoked']()),
    }),
  )

  const label = name.trim()
  const narrowed = Boolean(rows.search) || filter !== DASHBOARD_FILTER_ALL

  const submit = () => {
    if (!label || create.isPending) return
    create.mutate({
      name: label,
      access: dashboardFilterOf(permission, valuesOf(DASHBOARD_KEY_ACCESS)),
      mode: dashboardFilterOf(permission, [DASHBOARD_MODES.TEST]),
      domainId: sendingOnly && domain !== DASHBOARD_ALL_DOMAINS_VALUE ? domain : undefined,
    })
  }

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.API_KEYS]?.()}
      description={DASHBOARD_API_KEYS_DESCRIPTION()}
      contentLabel={m['dashboard.apiKeys.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter}>
            <MenuActionItem
              icon={Key}
              label={m['dashboard.apiKeys.enrollAResendKey']()}
              onSelect={() => setEnrolling(true)}
            />
          </DashboardExportMenu>
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.API_KEYS}
            data-demo="create-key"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_API_KEYS_SEARCH_LABEL()}
            placeholder={DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={DASHBOARD_API_KEYS_PERMISSION_LABEL()}
            value={filter}
            onValueChange={rows.first(setFilter)}
            options={permissionFilters}
          />
        </>
      }
    >
      <div className="grid gap-3" data-demo="api-key-list">
        <DataTable
          items={list.data?.data.map(keyRowOf)}
          columns={[
            ...DASHBOARD_KEY_COLUMNS(),
            dashboardActionsColumn<DashboardKey>((row) => (
              <DashboardRowMenu
                label={dashboardApiKeyActionsLabel(row.name)}
                actions={[
                  {
                    id: 'logs',
                    label: DASHBOARD_LOG_VIEW_LOGS(),
                    icon: ListMagnifyingGlass,
                    onSelect: () =>
                      void navigate(dashboardLogsHref({ [DASHBOARD_LOG_PARAMS.KEY]: row.id }), {
                        viewTransition: true,
                      }),
                  },
                  {
                    id: 'revoke',
                    label: DASHBOARD_API_KEY_REVOKE(),
                    icon: Trash,
                    destructive: true,
                    onSelect: () => setRevoking(row),
                  },
                ]}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={dashboardEmpty(DASHBOARD_SCREENS.API_KEYS, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.apiKeys.keys']()}
        />
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent
          frameTitle={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.API_KEYS]?.()}
          onFormSubmit={submit}
          frameActions={
            <>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  {DASHBOARD_CREATE_CANCEL()}
                </Button>
              </DialogClose>
              <Button
                type="submit"
                defaultAction
                data-demo="create-key-submit"
                disabled={!label || create.isPending}
              >
                {DASHBOARD_API_KEY_CREATE_SUBMIT()}
              </Button>
            </>
          }
        >
          <DialogHeader>
            <DialogTitle>{DASHBOARD_API_KEY_CREATE_TITLE()}</DialogTitle>
            <DialogDescription>{DASHBOARD_API_KEY_CREATE_DESCRIPTION()}</DialogDescription>
          </DialogHeader>
          <DashboardApiKeyFields
            name={name}
            onName={setName}
            permission={permission}
            onPermission={setPermission}
            domain={domain}
            onDomain={setDomain}
            domains={(domains.data?.data ?? []).map((entry) => ({
              value: entry.id,
              label: entry.name,
              description: DASHBOARD_API_KEY_ONE_DOMAIN_HINT(),
            }))}
          />
        </DialogContent>
      </Dialog>

      <DashboardApiKeyEnroll open={enrolling} onOpenChange={setEnrolling} />

      <DashboardSecretDialog
        open={token !== null}
        onOpenChange={(open) => {
          if (!open) setToken(null)
        }}
        frameTitle={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.API_KEYS]?.()}
        title={DASHBOARD_API_KEY_SHOWN_TITLE()}
        description={DASHBOARD_API_KEY_SHOWN_DESCRIPTION()}
        name={DASHBOARD_API_KEY_SHOWN_NAME()}
        value={token ?? ''}
        notice={DASHBOARD_API_KEY_SHOWN_NOTICE()}
      />

      <DashboardRemoveDialog
        open={revoking !== null}
        onOpenChange={(open) => {
          if (!open) setRevoking(null)
        }}
        title={dashboardApiKeyRevokeTitle(revoking?.name ?? DASHBOARD_API_KEY_UNNAMED())}
        description={DASHBOARD_API_KEY_REVOKE_DESCRIPTION()}
        actionLabel={DASHBOARD_API_KEY_REVOKE_ACTION()}
        data-demo="revoke-key"
        busy={revoke.isPending}
        onConfirm={() => {
          if (revoking) revoke.mutate({ id: revoking.id })
        }}
      />
    </ShellPage>
  )
}
