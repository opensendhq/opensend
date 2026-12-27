import {
  DASHBOARD_PEOPLE_ANY_AUDIENCE,
  DASHBOARD_PEOPLE_BLANK,
  DASHBOARD_PEOPLE_COLUMNS,
  dashboardAudienceOptions,
  dashboardPersonFields,
} from '@/constants/dashboard-people'
import {
  DASHBOARD_FIELD_NONE,
  DASHBOARD_FILTER_ALL,
  DASHBOARD_NO_MATCHES,
} from '@/constants/dashboard-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardContactsImport } from '@/components/dashboard/dashboard-contacts-import'
import { BellRinging, BellSlash, Plus, Trash, UploadSimple } from '@phosphor-icons/react'
import { DASHBOARD_CONTACTS_IMPORT_LABEL } from '@/constants/dashboard-contacts-import'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardContactSheet } from '@/components/dashboard/dashboard-contact-sheet'
import { DASHBOARD_CONTACT_STATUS_FILTERS } from '@/constants/dashboard-people-lists'
import { DASHBOARD_PEOPLE_AUDIENCES_LIMIT } from '@/constants/dashboard-list-windows'
import { DashboardPeopleTabs } from '@/components/dashboard/dashboard-people-tabs'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardContact } from '@/types/interfaces/dashboard-lists'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_EXPORT_CONTACTS } from '@/constants/dashboard-export'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-tabs'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ActionButton } from '@repo/ui/components/action-button'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { contactRowOf } from '@/lib/dashboard-people-rows'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardContacts() {
  const contactStatusFilters = useMemo(() => DASHBOARD_CONTACT_STATUS_FILTERS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_CONTACT_STATUS_FILTERS().map((option) => option.value),
  )
  const [audienceId, setAudienceId] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.AUDIENCE,
    DASHBOARD_FILTER_ALL,
  )
  const [opened, setOpened] = useState<string | null>(null)
  const [removing, setRemoving] = useState<DashboardContact | null>(null)
  const [importing, setImporting] = useState(false)
  const audiences = useQuery(
    api.audiences.list.queryOptions({ limit: DASHBOARD_PEOPLE_AUDIENCES_LIMIT }),
  )
  const exporter = useDashboardExport(DASHBOARD_EXPORT_CONTACTS, (window) =>
    queryClient.query(
      api.contacts.list.queryOptions({
        audienceId: audienceId === DASHBOARD_FILTER_ALL ? undefined : audienceId,
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_CONTACT_STATUSES)),
        limit: window.limit,
        offset: window.offset,
      }),
    ),
  )
  const list = useQuery(
    api.contacts.list.queryOptions(
      {
        audienceId: audienceId === DASHBOARD_FILTER_ALL ? undefined : audienceId,
        q: rows.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_CONTACT_STATUSES)),
        ...rows.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () => {
    void queryClient.invalidateQueries(api.contacts.pathFilter())
    void queryClient.invalidateQueries(api.audiences.pathFilter())
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }
  const create = useMutation(
    api.contacts.create.mutationOptions({
      onSuccess: (contact) => {
        refresh()
        toast.success(m['dashboard.contacts.contactAdded'](), {
          description: m['dashboard.contacts.isSubscribed']({ email: contact.email }),
        })
      },
      onError: dashboardFailed(m['dashboard.contacts.contactNotAdded']()),
    }),
  )
  const update = useMutation(
    api.contacts.update.mutationOptions({
      onSuccess: (contact) => {
        refresh()
        const subscribed = contact.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
        toast.success(
          subscribed
            ? m['dashboard.contacts.contactSubscribed']()
            : m['dashboard.contacts.contactUnsubscribed'](),
          {
            description: subscribed
              ? m['dashboard.contacts.getsBroadcastsAgain']({ email: contact.email })
              : m['dashboard.contacts.getsNoMoreBroadcasts']({ email: contact.email }),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.contacts.contactNotChanged']()),
    }),
  )
  const remove = useMutation(
    api.contacts.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(m['dashboard.contacts.contactDeleted'](), {
          description: m['dashboard.contacts.theyAreGoneFrom'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.contacts.contactNotDeleted']()),
    }),
  )
  const known = audiences.data?.data ?? []
  const narrowed =
    Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL || audienceId !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      title={m['dashboard.contacts.contacts']()}
      description={m['dashboard.contacts.everyoneInTheWorkspace']()}
      contentLabel={m['dashboard.contacts.results']()}
      tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.CONTACTS} />}
      actions={
        <>
          <DashboardExportMenu exporter={exporter}>
            <MenuActionItem
              icon={UploadSimple}
              label={DASHBOARD_CONTACTS_IMPORT_LABEL()}
              onSelect={() => setImporting(true)}
            />
          </DashboardExportMenu>
          <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} onClick={() => setCreating(true)}>
            <Plus />
            {m['dashboard.contacts.addContact']()}
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={m['dashboard.contacts.searchContacts']()}
            placeholder={m['dashboard.contacts.searchByAddressOr']()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['dashboard.contacts.audience']()}
            value={audienceId}
            onValueChange={rows.first(setAudienceId)}
            options={[DASHBOARD_PEOPLE_ANY_AUDIENCE(), ...dashboardAudienceOptions(known)]}
          />
          <DashboardFilterSelect
            label={m['dashboard.contacts.status']()}
            value={status}
            onValueChange={rows.first(setStatus)}
            options={contactStatusFilters}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(contactRowOf)}
          columns={[
            ...DASHBOARD_PEOPLE_COLUMNS(),
            dashboardActionsColumn<DashboardContact>((row) => {
              const subscribed = row.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
              return (
                <DashboardRowMenu
                  label={m['dashboard.contacts.actionsFor']({ email: row.email })}
                  actions={[
                    {
                      id: 'toggle',
                      label: subscribed
                        ? m['dashboard.contacts.unsubscribe']()
                        : m['dashboard.contacts.subscribeAgain'](),
                      icon: subscribed ? BellSlash : BellRinging,
                      onSelect: () =>
                        update.mutate({
                          id: row.id,
                          status: subscribed
                            ? DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
                            : DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
                        }),
                    },
                    {
                      id: 'delete',
                      label: m['dashboard.contacts.delete'](),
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
          onRowClick={(row) => setOpened(row.id)}
          rowLabel={(row) => row.email}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={narrowed ? DASHBOARD_NO_MATCHES() : DASHBOARD_PEOPLE_BLANK()}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.contacts.contacts2']()}
        />
      </div>

      <DashboardContactsImport open={importing} onOpenChange={setImporting} audiences={known} />
      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={m['dashboard.contacts.addContact2']()}
        description={m['dashboard.contacts.theyAreSubscribedStraight']()}
        fields={dashboardPersonFields(known)}
        submitLabel={m['dashboard.contacts.addContact3']()}
        onCreate={(values) =>
          create.mutateAsync({
            email: values.email ?? '',
            firstName: values.firstName ?? '',
            lastName: values.lastName ?? '',
            audienceIds:
              values.audienceId && values.audienceId !== DASHBOARD_FIELD_NONE
                ? [values.audienceId]
                : [],
          })
        }
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.contacts.delete2']({
          value: removing?.email ?? m['dashboard.contacts.thisContact'](),
        })}
        description={m['dashboard.contacts.theyLeaveTheWorkspace']()}
        actionLabel={m['dashboard.contacts.deleteContact']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />

      <DashboardContactSheet contactId={opened} onClose={() => setOpened(null)} />
    </ShellPage>
  )
}
