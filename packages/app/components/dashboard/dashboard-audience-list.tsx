import {
  DASHBOARD_AUDIENCE_NEW_DESCRIPTION,
  DASHBOARD_AUDIENCE_NEW_SUBMIT,
  DASHBOARD_AUDIENCE_NEW_TITLE,
  DASHBOARD_AUDIENCES_DESCRIPTION,
  DASHBOARD_AUDIENCES_SEARCH_LABEL,
  DASHBOARD_AUDIENCES_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_AUDIENCE_COLUMNS,
  DASHBOARD_AUDIENCE_FIELDS,
  DASHBOARD_AUDIENCE_RANGE,
  DASHBOARD_AUDIENCE_TIME,
  dashboardEmpty,
} from '@/constants/dashboard-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_PEOPLE_TABS, dashboardRenameFields } from '@/constants/dashboard-people'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardPeopleTabs } from '@/components/dashboard/dashboard-people-tabs'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardAudience } from '@/types/interfaces/dashboard-lists'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { audienceRowOf, dashboardWindowOf } from '@/lib/dashboard-rows'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/analytics'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardTime } from '@/hooks/use-dashboard-time'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { PencilSimple, Trash } from '@phosphor-icons/react'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardAudienceList() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [time, setTime] = useDashboardTime(DASHBOARD_AUDIENCE_TIME)
  const [removing, setRemoving] = useState<DashboardAudience | null>(null)
  const [renaming, setRenaming] = useState<DashboardAudience | null>(null)
  const list = useQuery(
    api.audiences.list.queryOptions(
      { q: rows.search, ...dashboardWindowOf(time), ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () => {
    void queryClient.invalidateQueries(api.audiences.pathFilter())
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }
  const create = useMutation(
    api.audiences.create.mutationOptions({
      onSuccess: (audience) => {
        refresh()
        toast.success('Audience created', {
          description: `${audience.name} is ready for its first contacts.`,
        })
      },
      onError: dashboardFailed('Audience not created'),
    }),
  )
  const remove = useMutation(
    api.audiences.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success('Audience deleted', { description: 'Its contacts stay in the workspace.' })
        setRemoving(null)
      },
      onError: dashboardFailed('Audience not deleted'),
    }),
  )
  const rename = useMutation(
    api.audiences.update.mutationOptions({
      onSuccess: (audience) => {
        refresh()
        toast.success('Audience renamed', { description: `It is called ${audience.name} now.` })
      },
      onError: dashboardFailed('Audience not renamed'),
    }),
  )
  const narrowed = Boolean(rows.search) || time.range !== DASHBOARD_AUDIENCE_RANGE

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.AUDIENCES]}
      description={DASHBOARD_AUDIENCES_DESCRIPTION}
      contentLabel="Results"
      tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.AUDIENCES} />}
      actions={
        <DashboardKeyAction
          screen={DASHBOARD_SCREENS.AUDIENCES}
          data-demo="new-audience"
          onClick={() => setCreating(true)}
        />
      }
      toolbar={
        <>
          <SearchField
            value={rows.query}
            onChange={rows.setQuery}
            aria-label={DASHBOARD_AUDIENCES_SEARCH_LABEL}
            placeholder={DASHBOARD_AUDIENCES_SEARCH_PLACEHOLDER}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <TimeRangeFilter
            label="Created"
            text={TIME_RANGE_LABELS()[time.range]}
            value={time}
            onChange={rows.first(setTime)}
            defaultRange={DASHBOARD_AUDIENCE_RANGE}
            heading="Created"
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(audienceRowOf)}
          columns={[
            ...DASHBOARD_AUDIENCE_COLUMNS,
            dashboardActionsColumn<DashboardAudience>((row) => (
              <DashboardRowMenu
                label={`Actions for ${row.name}`}
                actions={[
                  {
                    id: 'rename',
                    label: 'Rename',
                    icon: PencilSimple,
                    onSelect: () => setRenaming(row),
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
          rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.AUDIENCE, row.id)}
          rowLabel={(row) => row.name}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUDIENCES, narrowed, () => setCreating(true))}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun="audiences"
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_AUDIENCE_NEW_TITLE}
        description={DASHBOARD_AUDIENCE_NEW_DESCRIPTION}
        fields={DASHBOARD_AUDIENCE_FIELDS}
        submitLabel={DASHBOARD_AUDIENCE_NEW_SUBMIT}
        onCreate={(values) => create.mutateAsync({ name: values.name ?? '' })}
      />

      <DashboardCreateDialog
        open={renaming !== null}
        onOpenChange={(open) => {
          if (!open) setRenaming(null)
        }}
        title="Rename audience"
        description="Its contacts and broadcasts stay as they are."
        fields={dashboardRenameFields(renaming?.name ?? '')}
        submitLabel="Rename"
        onCreate={(values) =>
          renaming ? rename.mutateAsync({ id: renaming.id, name: values.name ?? '' }) : undefined
        }
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={`Delete ${removing?.name ?? 'this audience'}?`}
        description="Broadcasts can no longer be sent to it. Its contacts stay in the workspace."
        actionLabel="Delete audience"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
