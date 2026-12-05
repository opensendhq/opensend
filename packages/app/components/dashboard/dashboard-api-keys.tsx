import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import {
  DASHBOARD_ALL_DOMAINS,
  DASHBOARD_ALL_DOMAINS_VALUE,
  DASHBOARD_DEFAULT_PERMISSION,
  DASHBOARD_KEY_COLUMNS,
  DASHBOARD_PERMISSIONS,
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
  DASHBOARD_FILTER_ALL,
  DASHBOARD_PERMISSION_FILTERS,
  dashboardEmpty,
} from '@/constants/dashboard-lists'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
} from '@repo/api/constants/dashboard-sets'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardApiKeyEnroll } from '@/components/dashboard/dashboard-api-key-enroll'
import { DashboardSecretDialog } from '@/components/dashboard/dashboard-secret-dialog'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DASHBOARD_LIST_LIMIT, DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { dashboardFilterOf, keyRowOf } from '@/lib/dashboard-rows'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import type { DashboardKey } from '@/types/interfaces/dashboard'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { valuesOf } from '@repo/api/constants/sets'
import { Label } from '@repo/ui/components/label'
import { Input } from '@repo/ui/components/input'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DASHBOARD_LOG_PARAMS, DASHBOARD_LOG_VIEW_LOGS, dashboardLogsHref } from '@/constants/dashboard-logs'
import { Key, ListMagnifyingGlass, Trash } from '@phosphor-icons/react'
import { useNavigate } from 'react-router'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'

export function DashboardApiKeys() {
  const navigate = useNavigate()
  const api = useDashboard()
  const queryClient = useQueryClient()
  const nameId = useId()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [filter, setFilter] = useState(DASHBOARD_FILTER_ALL)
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

  const exporter = useDashboardExport(DASHBOARD_SCREENS.API_KEYS, (window) =>
    queryClient.fetchQuery(
      api.apiKeys.list.queryOptions({
        q: rows.search,
        access: dashboardFilterOf(filter, valuesOf(DASHBOARD_KEY_ACCESS)),
        mode: dashboardFilterOf(filter, [DASHBOARD_MODES.TEST]),
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.apiKeys.list.queryOptions(
      {
        q: rows.search,
        access: dashboardFilterOf(filter, valuesOf(DASHBOARD_KEY_ACCESS)),
        mode: dashboardFilterOf(filter, [DASHBOARD_MODES.TEST]),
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
      onError: dashboardFailed('Key not created'),
    }),
  )
  const revoke = useMutation(
    api.apiKeys.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Key revoked', { description: 'Requests that use it are refused now.' })
        setRevoking(null)
      },
      onError: dashboardFailed('Key not revoked'),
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
      title="API keys"
      description="Keys that let your programs send."
      contentLabel="Results"
      actions={
        <>
          <DashboardExportMenu exporter={exporter}>
            <MenuActionItem
              icon={Key}
              label="Enroll a Resend key"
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
            aria-label="Search API keys"
            placeholder="Search by name or token"
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label="Permission"
            value={filter}
            onValueChange={rows.first(setFilter)}
            options={DASHBOARD_PERMISSION_FILTERS}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(keyRowOf)}
          columns={[
            ...DASHBOARD_KEY_COLUMNS,
            dashboardActionsColumn<DashboardKey>((row) => (
              <DashboardRowMenu
                label={`Actions for ${row.name}`}
                actions={[
                  {
                    id: 'logs',
                    label: DASHBOARD_LOG_VIEW_LOGS,
                    icon: ListMagnifyingGlass,
                    onSelect: () =>
                      void navigate(dashboardLogsHref({ [DASHBOARD_LOG_PARAMS.KEY]: row.id }), {
                        viewTransition: true,
                      }),
                  },
                  {
                    id: 'revoke',
                    label: 'Revoke',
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
        <DashboardPager list={rows} total={list.data?.total} failed={list.isError} noun="keys" />
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent
          frameTitle="API keys"
          onFormSubmit={submit}
          frameActions={
            <>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" defaultAction disabled={!label || create.isPending}>
                Create key
              </Button>
            </>
          }
        >
          <DialogHeader>
            <DialogTitle>Create an API key</DialogTitle>
            <DialogDescription>Name it after the program that will hold it.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor={nameId}>Name</Label>
              <Input
                id={nameId}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Production server"
                aria-required
                autoComplete="off"
              />
            </div>
            <div className="grid gap-2">
              <Label>Permission</Label>
              <Select value={permission} onValueChange={setPermission}>
                <SelectTrigger aria-label="Permission">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DASHBOARD_PERMISSIONS.map((entry) => (
                    <SelectItem
                      key={entry.value}
                      value={entry.value}
                      description={entry.description}
                    >
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {sendingOnly ? (
              <div className="grid gap-2">
                <Label>Domain</Label>
                <Select value={domain} onValueChange={setDomain}>
                  <SelectTrigger aria-label="Domain">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value={DASHBOARD_ALL_DOMAINS_VALUE}
                      description="Can send from any verified domain."
                    >
                      {DASHBOARD_ALL_DOMAINS}
                    </SelectItem>
                    {domains.data?.data.map((entry) => (
                      <SelectItem
                        key={entry.id}
                        value={entry.id}
                        description="Can send from this domain only."
                      >
                        {entry.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      <DashboardApiKeyEnroll open={enrolling} onOpenChange={setEnrolling} />

      <DashboardSecretDialog
        open={token !== null}
        onOpenChange={(open) => {
          if (!open) setToken(null)
        }}
        frameTitle="API keys"
        title="Your new key"
        description="Copy it now. It is not shown again."
        name="API key"
        value={token ?? ''}
        notice="Anyone holding this key can send as you. Keep it out of the browser."
      />

      <DashboardRemoveDialog
        open={revoking !== null}
        onOpenChange={(open) => {
          if (!open) setRevoking(null)
        }}
        title={`Revoke ${revoking?.name ?? 'this key'}?`}
        description="Programs that use this key stop working at once. This cannot be undone."
        actionLabel="Revoke key"
        busy={revoke.isPending}
        onConfirm={() => {
          if (revoking) revoke.mutate({ id: revoking.id })
        }}
      />
    </ShellPage>
  )
}
