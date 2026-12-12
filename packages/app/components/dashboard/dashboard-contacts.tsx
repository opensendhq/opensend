import {
  DASHBOARD_PEOPLE_ANY_AUDIENCE,
  DASHBOARD_PEOPLE_AUDIENCES_LIMIT,
  DASHBOARD_PEOPLE_BLANK,
  DASHBOARD_PEOPLE_COLUMNS,
  DASHBOARD_PEOPLE_TABS,
  dashboardAudienceOptions,
  dashboardPersonFields,
} from '@/constants/dashboard-people'
import {
  DASHBOARD_CONTACT_STATUS_FILTERS,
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
import { contactRowOf, dashboardFilterOf } from '@/lib/dashboard-rows'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ActionButton } from '@repo/ui/components/action-button'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardContacts() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_CONTACT_STATUS_FILTERS.map((option) => option.value),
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
    queryClient.fetchQuery(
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
        toast.success('Contact added', { description: `${contact.email} is subscribed.` })
      },
      onError: dashboardFailed('Contact not added'),
    }),
  )
  const update = useMutation(
    api.contacts.update.mutationOptions({
      onSuccess: (contact) => {
        refresh()
        const subscribed = contact.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
        toast.success(subscribed ? 'Contact subscribed' : 'Contact unsubscribed', {
          description: subscribed
            ? `${contact.email} gets broadcasts again.`
            : `${contact.email} gets no more broadcasts.`,
        })
      },
      onError: dashboardFailed('Contact not changed'),
    }),
  )
  const remove = useMutation(
    api.contacts.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success('Contact deleted', { description: 'They are gone from every audience.' })
        setRemoving(null)
      },
      onError: dashboardFailed('Contact not deleted'),
    }),
  )
  const known = audiences.data?.data ?? []
  const narrowed =
    Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL || audienceId !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      title="Contacts"
      description="Everyone in the workspace, each once."
      contentLabel="Results"
      tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.CONTACTS} />}
      actions={
        <>
          <DashboardExportMenu exporter={exporter}>
            <MenuActionItem
              icon={UploadSimple}
              label={DASHBOARD_CONTACTS_IMPORT_LABEL}
              onSelect={() => setImporting(true)}
            />
          </DashboardExportMenu>
          <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} onClick={() => setCreating(true)}>
            <Plus />
            Add contact
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label="Search contacts"
            placeholder="Search by address or name"
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label="Audience"
            value={audienceId}
            onValueChange={rows.first(setAudienceId)}
            options={[DASHBOARD_PEOPLE_ANY_AUDIENCE, ...dashboardAudienceOptions(known)]}
          />
          <DashboardFilterSelect
            label="Status"
            value={status}
            onValueChange={rows.first(setStatus)}
            options={DASHBOARD_CONTACT_STATUS_FILTERS}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(contactRowOf)}
          columns={[
            ...DASHBOARD_PEOPLE_COLUMNS,
            dashboardActionsColumn<DashboardContact>((row) => {
              const subscribed = row.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
              return (
                <DashboardRowMenu
                  label={`Actions for ${row.email}`}
                  actions={[
                    {
                      id: 'toggle',
                      label: subscribed ? 'Unsubscribe' : 'Subscribe again',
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
                      label: 'Delete',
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
          empty={narrowed ? DASHBOARD_NO_MATCHES : DASHBOARD_PEOPLE_BLANK}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun="contacts"
        />
      </div>

      <DashboardContactsImport open={importing} onOpenChange={setImporting} audiences={known} />
      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title="Add contact"
        description="They are subscribed straight away."
        fields={dashboardPersonFields(known)}
        submitLabel="Add contact"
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
        title={`Delete ${removing?.email ?? 'this contact'}?`}
        description="They leave the workspace and every audience for good."
        actionLabel="Delete contact"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />

      <DashboardContactSheet contactId={opened} onClose={() => setOpened(null)} />
    </ShellPage>
  )
}
