import {
  DASHBOARD_PEOPLE_TABS,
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
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ActionButton } from '@repo/ui/components/action-button'
import { DASHBOARD_NO_MATCHES } from '@/constants/dashboard-lists'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardContactProperties() {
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
        toast.success('Property created', {
          description: `Write {{${property.key}}} in a broadcast to fill it in.`,
        })
      },
      onError: dashboardFailed('Property not created'),
    }),
  )
  const remove = useMutation(
    api.contactProperties.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success('Property deleted', {
          description: 'Contacts keep the values they hold under it.',
        })
        setRemoving(null)
      },
      onError: dashboardFailed('Property not deleted'),
    }),
  )

  return (
    <ShellPage
      title="Properties"
      description="Values a contact can hold."
      contentLabel="Results"
      tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.PROPERTIES} />}
      actions={
        <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} onClick={() => setCreating(true)}>
          <Plus />
          New property
        </ActionButton>
      }
      toolbar={
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label="Search properties"
          placeholder="Search by key"
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(propertyItemOf)}
          columns={[
            ...DASHBOARD_PROPERTY_COLUMNS,
            dashboardActionsColumn<DashboardPropertyItem>((row) => (
              <DashboardRowMenu
                label={`Actions for ${row.key}`}
                actions={[
                  {
                    id: 'edit',
                    label: 'Change fallback',
                    icon: PencilSimple,
                    onSelect: () => setEditing(row.id),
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
            )),
          ]}
          itemKey={(row) => row.id}
          onRowClick={(row) => setEditing(row.id)}
          rowLabel={(row) => row.key}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={rows.search ? DASHBOARD_NO_MATCHES : DASHBOARD_PROPERTIES_BLANK}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun="properties"
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title="New property"
        description="Its key and type cannot change later."
        fields={DASHBOARD_PROPERTY_FIELDS}
        submitLabel="Create property"
        onCreate={(values) => {
          const type =
            valuesOf(DASHBOARD_PROPERTY_TYPES).find((known) => known === values.type) ??
            DASHBOARD_PROPERTY_TYPES.STRING
          const text = values.fallback ?? ''
          const fallback = text ? propertyValueOf(type, text) : null
          if (fallback === undefined) {
            toast.error('Property not created', { description: DASHBOARD_PROPERTY_HINTS[type] })
            return Promise.reject(new Error(DASHBOARD_PROPERTY_HINTS[type]))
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
        title={`Delete ${removing?.key ?? 'this property'}?`}
        description="Contacts keep their values, with no type and no fallback."
        actionLabel="Delete property"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
