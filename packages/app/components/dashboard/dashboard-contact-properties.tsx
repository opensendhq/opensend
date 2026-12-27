import {
  DASHBOARD_PROPERTIES_DESCRIPTION,
  DASHBOARD_PROPERTIES_SEARCH_LABEL,
  DASHBOARD_PROPERTIES_SEARCH_PLACEHOLDER,
  DASHBOARD_PROPERTIES_TITLE,
  DASHBOARD_PROPERTY_NEW,
  DASHBOARD_PROPERTY_NEW_DESCRIPTION,
  DASHBOARD_PROPERTY_NEW_SUBMIT,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_PROPERTIES_BLANK,
  DASHBOARD_PROPERTY_COLUMNS,
  DASHBOARD_PROPERTY_FIELDS,
  DASHBOARD_PROPERTY_HINTS,
  propertyItemOf,
  propertyValueOf,
} from '@/constants/dashboard-people'
import { DashboardContactPropertyEdit } from '@/components/dashboard/dashboard-contact-property-edit'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardPeopleTabs } from '@/components/dashboard/dashboard-people-tabs'
import type { DashboardPropertyItem } from '@/types/interfaces/dashboard-people'
import { DASHBOARD_PROPERTY_TYPES } from '@repo/api/constants/dashboard-people'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { DASHBOARD_NO_MATCHES } from '@/constants/dashboard-lists'
import { DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-tabs'
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ActionButton } from '@repo/ui/components/action-button'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardContactProperties() {
  const propertyFields = useMemo(() => DASHBOARD_PROPERTY_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [editing, setEditing] = useState<string | null>(null)
  const [removing, setRemoving] = useState<DashboardPropertyItem | null>(null)
  const list = useQuery(
    api.contactProperties.list.queryOptions(
      { q: rows.search, ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () => void queryClient.invalidateQueries(api.contactProperties.pathFilter())
  const create = useMutation(
    api.contactProperties.create.mutationOptions({
      onSuccess: (property) => {
        refresh()
        toast.success(m['dashboard.contactProperties.propertyCreated'](), {
          description: m['dashboard.contactProperties.writeInABroadcast']({ key: property.key }),
        })
      },
      onError: dashboardFailed(m['dashboard.contactProperties.propertyNotCreated']()),
    }),
  )
  const remove = useMutation(
    api.contactProperties.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(m['dashboard.contactProperties.propertyDeleted'](), {
          description: m['dashboard.contactProperties.contactsKeepTheValues'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.contactProperties.propertyNotDeleted']()),
    }),
  )

  return (
    <ShellPage
      title={DASHBOARD_PROPERTIES_TITLE()}
      description={DASHBOARD_PROPERTIES_DESCRIPTION()}
      contentLabel={m['dashboard.contactProperties.results']()}
      tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.PROPERTIES} />}
      actions={
        <ActionButton
          size="sm"
          keys={DASHBOARD_ACTION_KEYS}
          data-demo="new-property"
          onClick={() => setCreating(true)}
        >
          <Plus />
          {DASHBOARD_PROPERTY_NEW()}
        </ActionButton>
      }
      toolbar={
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={DASHBOARD_PROPERTIES_SEARCH_LABEL()}
          placeholder={DASHBOARD_PROPERTIES_SEARCH_PLACEHOLDER()}
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(propertyItemOf)}
          columns={[
            ...DASHBOARD_PROPERTY_COLUMNS(),
            dashboardActionsColumn<DashboardPropertyItem>((row) => (
              <DashboardRowMenu
                label={m['dashboard.contactProperties.actionsFor']({ key: row.key })}
                actions={[
                  {
                    id: 'edit',
                    label: m['dashboard.contactProperties.changeFallback'](),
                    icon: PencilSimple,
                    onSelect: () => setEditing(row.id),
                  },
                  {
                    id: 'delete',
                    label: m['dashboard.contactProperties.delete'](),
                    icon: Trash,
                    destructive: true,
                    onSelect: () => setRemoving(row),
                  },
                ]}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          onRowClick={(row) => setEditing(row.id)}
          rowLabel={(row) => row.key}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={rows.search ? DASHBOARD_NO_MATCHES() : DASHBOARD_PROPERTIES_BLANK()}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.contactProperties.properties']()}
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_PROPERTY_NEW()}
        description={DASHBOARD_PROPERTY_NEW_DESCRIPTION()}
        fields={propertyFields}
        submitLabel={DASHBOARD_PROPERTY_NEW_SUBMIT()}
        onCreate={(values) => {
          const type =
            valuesOf(DASHBOARD_PROPERTY_TYPES).find((known) => known === values.type) ??
            DASHBOARD_PROPERTY_TYPES.STRING
          const text = values.fallback ?? ''
          const fallback = text ? propertyValueOf(type, text) : null
          if (fallback === undefined) {
            toast.error(m['dashboard.contactProperties.propertyNotCreated2'](), {
              description: DASHBOARD_PROPERTY_HINTS[type]?.(),
            })
            return Promise.reject(new Error(DASHBOARD_PROPERTY_HINTS[type]?.()))
          }
          return create.mutateAsync({ key: values.key ?? '', type, fallback })
        }}
      />

      <DashboardContactPropertyEdit id={editing} onClose={() => setEditing(null)} />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.contactProperties.delete2']({
          value: removing?.key ?? m['dashboard.contactProperties.thisProperty'](),
        })}
        description={m['dashboard.contactProperties.contactsKeepTheirValues']()}
        actionLabel={m['dashboard.contactProperties.deleteProperty']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
