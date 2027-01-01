import {
  DASHBOARD_AUDIENCE_DESCRIPTION,
  DASHBOARD_AUDIENCE_EYEBROW,
  DASHBOARD_CONTACT_ADD_DESCRIPTION,
  DASHBOARD_CONTACT_ADD_TITLE,
  DASHBOARD_CONTACTS_SEARCH_LABEL,
  DASHBOARD_CONTACTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_CONTACT_COLUMNS,
  DASHBOARD_CONTACT_FIELDS,
  DASHBOARD_CONTACT_STATUS_FILTERS,
} from '@/constants/dashboard-people-lists'
import { BellSlash, BellRinging, Plus, Trash, UploadSimple, UserMinus } from '@phosphor-icons/react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardContactsImport } from '@/components/dashboard/dashboard-contacts-import'
import { DROPDOWN_MENU_ITEM_VARIANTS, SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DASHBOARD_CONTACTS_IMPORT_LABEL } from '@/constants/dashboard-contacts-import'
import { DASHBOARD_LIVE_MS, DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardContactSheet } from '@/components/dashboard/dashboard-contact-sheet'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardAudienceRemove } from '@/hooks/use-dashboard-audience-remove'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { DASHBOARD_MISSING_CODE } from '@/constants/dashboard-gate'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import type { DashboardContact } from '@/types/interfaces/dashboard-lists'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_EXPORT_CONTACTS } from '@/constants/dashboard-export'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ActionButton } from '@repo/ui/components/action-button'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { contactRowOf } from '@/lib/dashboard-people-rows'
import { errorCode } from '@repo/client/lib/query-errors'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { useNavigate, useParams } from 'react-router'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardAudience() {
  const contactStatusFilters = useMemo(() => DASHBOARD_CONTACT_STATUS_FILTERS(), [])
  const contactFields = useMemo(() => DASHBOARD_CONTACT_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { id = '' } = useParams()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_CONTACT_STATUS_FILTERS().map((option) => option.value),
  )
  const [removing, setRemoving] = useState<DashboardContact | null>(null)
  const [opened, setOpened] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  const removeAudience = useDashboardAudienceRemove({
    onDone: () =>
      void navigate(dashboardPath(DASHBOARD_SCREENS.AUDIENCES), { viewTransition: true }),
  })
  const audience = useQuery(
    api.audiences.get.queryOptions({ id }, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
  const exporter = useDashboardExport(DASHBOARD_EXPORT_CONTACTS, (window) =>
    queryClient.query(
      api.contacts.list.queryOptions({
        audienceId: id,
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
        audienceId: id,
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
        toast.success(m['dashboard.audience.contactAdded'](), {
          description: m['dashboard.audience.isSubscribed']({ email: contact.email }),
        })
      },
      onError: dashboardFailed(m['dashboard.audience.contactNotAdded']()),
    }),
  )
  const join = useMutation(
    api.audiences.join.mutationOptions({
      onSuccess: (contact) => {
        refresh()
        toast.success(m['dashboard.audience.contactAdded2'](), {
          description: m['dashboard.audience.wasAContactAlready']({ email: contact.email }),
        })
      },
      onError: dashboardFailed(m['dashboard.audience.contactNotAdded2']()),
    }),
  )
  const leave = useMutation(
    api.audiences.leave.mutationOptions({
      onSuccess: (contact) => {
        refresh()
        toast.success(m['dashboard.audience.removedFromAudience'](), {
          description: m['dashboard.audience.staysAContact']({ email: contact.email }),
        })
      },
      onError: dashboardFailed(m['dashboard.audience.notRemovedFromAudience']()),
    }),
  )
  const add = async (email: string, firstName: string, lastName: string) => {
    const known = await queryClient
      .query(api.contacts.get.queryOptions({ id: email }, { staleTime: 0, retry: false }))
      .catch((error: unknown) => {
        if (errorCode(error) === DASHBOARD_MISSING_CODE) return null
        throw error
      })
    if (known) return join.mutateAsync({ id, contact: known.id })
    return create.mutateAsync({ email, firstName, lastName, audienceIds: [id] })
  }
  const update = useMutation(
    api.contacts.update.mutationOptions({
      onSuccess: (contact) => {
        refresh()
        const subscribed = contact.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
        toast.success(
          subscribed
            ? m['dashboard.audience.contactSubscribed']()
            : m['dashboard.audience.contactUnsubscribed'](),
          {
            description: subscribed
              ? m['dashboard.audience.getsBroadcastsAgain']({ email: contact.email })
              : m['dashboard.audience.getsNoMoreBroadcasts']({ email: contact.email }),
          },
        )
      },
      onError: dashboardFailed(m['dashboard.audience.contactNotChanged']()),
    }),
  )
  const remove = useMutation(
    api.contacts.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(m['dashboard.audience.contactDeleted'](), {
          description: m['dashboard.audience.theyAreGoneFrom'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.audience.contactNotDeleted']()),
    }),
  )

  if (audience.isError && !audience.data) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_AUDIENCE_EYEBROW()}
        description={m['dashboard.audience.thisAudienceCouldNot']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.AUDIENCES)}
        onRetry={() => void audience.refetch()}
      />
    )
  }

  const narrowed = Boolean(rows.search) || status !== DASHBOARD_FILTER_ALL

  return (
    <ShellPage
      eyebrow={DASHBOARD_AUDIENCE_EYEBROW()}
      description={DASHBOARD_AUDIENCE_DESCRIPTION()}
      contentLabel={m['dashboard.audience.contacts']()}
      title={audience.data?.name ?? DASHBOARD_LOADING_TITLE()}
      actions={
        <>
          <DashboardExportMenu
            exporter={exporter}
            danger={
              <MenuActionItem
                icon={Trash}
                label={m['dashboard.audienceList.deleteAudience']()}
                variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
                onSelect={() => setDeleting(true)}
              />
            }
          >
            <MenuActionItem
              icon={UploadSimple}
              label={DASHBOARD_CONTACTS_IMPORT_LABEL()}
              onSelect={() => setImporting(true)}
            />
          </DashboardExportMenu>
          <ActionButton
            size="sm"
            keys={DASHBOARD_ACTION_KEYS}
            data-demo="add-contact"
            onClick={() => setCreating(true)}
          >
            <Plus />
            {DASHBOARD_CONTACT_ADD_TITLE()}
          </ActionButton>
        </>
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_CONTACTS_SEARCH_LABEL()}
            placeholder={DASHBOARD_CONTACTS_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['dashboard.audience.status']()}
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
            ...DASHBOARD_CONTACT_COLUMNS(),
            dashboardActionsColumn<DashboardContact>((row) => {
              const subscribed = row.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
              return (
                <DashboardRowMenu
                  label={m['dashboard.audience.actionsFor']({ email: row.email })}
                  actions={[
                    {
                      id: 'toggle',
                      label: subscribed
                        ? m['dashboard.audience.unsubscribe']()
                        : m['dashboard.audience.subscribeAgain'](),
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
                      id: 'leave',
                      label: m['dashboard.audience.removeFromAudience'](),
                      icon: UserMinus,
                      onSelect: () => leave.mutate({ id, contact: row.id }),
                    },
                    {
                      id: 'delete',
                      label: m['dashboard.audience.deleteContact'](),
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
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUDIENCE, narrowed)}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.audience.contacts2']()}
        />
      </div>

      <DashboardContactsImport
        open={importing}
        onOpenChange={setImporting}
        audienceId={id}
        audienceName={audience.data?.name}
      />
      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_CONTACT_ADD_TITLE()}
        description={DASHBOARD_CONTACT_ADD_DESCRIPTION()}
        fields={contactFields}
        submitLabel={DASHBOARD_CONTACT_ADD_TITLE()}
        onCreate={(values) =>
          add(
            (values.email ?? '').trim().toLowerCase(),
            values.firstName ?? '',
            values.lastName ?? '',
          )
        }
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.audience.delete']({
          value: removing?.email ?? m['dashboard.audience.thisContact'](),
        })}
        description={m['dashboard.audience.theyLeaveTheWorkspace']()}
        actionLabel={m['dashboard.audience.deleteContact2']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />

      <DashboardRemoveDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={m['dashboard.audienceList.delete2']({
          value: audience.data?.name ?? m['dashboard.audienceList.thisAudience'](),
        })}
        description={m['dashboard.audienceList.broadcastsCanNoLonger']()}
        actionLabel={m['dashboard.audienceList.deleteAudience']()}
        busy={removeAudience.busy}
        onConfirm={() => removeAudience.run(id)}
      />

      <DashboardContactSheet contactId={opened} onClose={() => setOpened(null)} />
    </ShellPage>
  )
}
