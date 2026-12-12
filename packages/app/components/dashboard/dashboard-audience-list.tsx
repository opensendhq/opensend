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
import { m } from '@repo/messages/paraglide/messages'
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
import { useMemo, useState } from 'react'

export function DashboardAudienceList() {
  const audienceFields = useMemo(() => DASHBOARD_AUDIENCE_FIELDS(), [])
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
        toast.success(m['dashboard.audienceList.audienceCreated'](), {
          description: m['dashboard.audienceList.isReadyForIts']({ name: audience.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.audienceList.audienceNotCreated']()),
    }),
  )
  const remove = useMutation(
    api.audiences.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(m['dashboard.audienceList.audienceDeleted'](), {
          description: m['dashboard.audienceList.itsContactsStayIn'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.audienceList.audienceNotDeleted']()),
    }),
  )
  const rename = useMutation(
    api.audiences.update.mutationOptions({
      onSuccess: (audience) => {
        refresh()
        toast.success(m['dashboard.audienceList.audienceRenamed'](), {
          description: m['dashboard.audienceList.itIsCalledNow']({ name: audience.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.audienceList.audienceNotRenamed']()),
    }),
  )
  const narrowed = Boolean(rows.search) || time.range !== DASHBOARD_AUDIENCE_RANGE

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.AUDIENCES]?.()}
      description={DASHBOARD_AUDIENCES_DESCRIPTION()}
      contentLabel={m['dashboard.audienceList.results']()}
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
            aria-label={DASHBOARD_AUDIENCES_SEARCH_LABEL()}
            placeholder={DASHBOARD_AUDIENCES_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <TimeRangeFilter
            label={m['dashboard.audienceList.created']()}
            text={TIME_RANGE_LABELS()[time.range]}
            value={time}
            onChange={rows.first(setTime)}
            defaultRange={DASHBOARD_AUDIENCE_RANGE}
            heading={m['dashboard.audienceList.created2']()}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(audienceRowOf)}
          columns={[
            ...DASHBOARD_AUDIENCE_COLUMNS(),
            dashboardActionsColumn<DashboardAudience>((row) => (
              <DashboardRowMenu
                label={m['dashboard.audienceList.actionsFor']({ name: row.name })}
                actions={[
                  {
                    id: 'rename',
                    label: m['dashboard.audienceList.rename'](),
                    icon: PencilSimple,
                    onSelect: () => setRenaming(row),
                  },
                  {
                    id: 'delete',
                    label: m['dashboard.audienceList.delete'](),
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
          noun={m['dashboard.audienceList.audiences']()}
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_AUDIENCE_NEW_TITLE()}
        description={DASHBOARD_AUDIENCE_NEW_DESCRIPTION()}
        fields={audienceFields}
        submitLabel={DASHBOARD_AUDIENCE_NEW_SUBMIT()}
        onCreate={(values) => create.mutateAsync({ name: values.name ?? '' })}
      />

      <DashboardCreateDialog
        open={renaming !== null}
        onOpenChange={(open) => {
          if (!open) setRenaming(null)
        }}
        title={m['dashboard.audienceList.renameAudience']()}
        description={m['dashboard.audienceList.itsContactsAndBroadcasts']()}
        fields={dashboardRenameFields(renaming?.name ?? '')}
        submitLabel={m['dashboard.audienceList.rename2']()}
        onCreate={(values) =>
          renaming ? rename.mutateAsync({ id: renaming.id, name: values.name ?? '' }) : undefined
        }
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.audienceList.delete2']({
          value: removing?.name ?? m['dashboard.audienceList.thisAudience'](),
        })}
        description={m['dashboard.audienceList.broadcastsCanNoLonger']()}
        actionLabel={m['dashboard.audienceList.deleteAudience']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
