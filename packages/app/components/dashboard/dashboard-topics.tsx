import {
  DASHBOARD_TOPIC_NEW,
  DASHBOARD_TOPIC_NEW_DESCRIPTION,
  DASHBOARD_TOPIC_NEW_SUBMIT,
  DASHBOARD_TOPICS_DESCRIPTION,
  DASHBOARD_TOPICS_SEARCH_LABEL,
  DASHBOARD_TOPICS_SEARCH_PLACEHOLDER,
  DASHBOARD_TOPICS_TITLE,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_TOPIC_COLUMNS,
  DASHBOARD_TOPICS_BLANK,
  dashboardTopicFields,
  topicItemOf,
} from '@/constants/dashboard-people'
import {
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
} from '@repo/api/constants/dashboard-people'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardPeopleTabs } from '@/components/dashboard/dashboard-people-tabs'
import { DashboardTopicEdit } from '@/components/dashboard/dashboard-topic-edit'
import type { DashboardTopicItem } from '@/types/interfaces/dashboard-people'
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
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardTopics() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { creating, setCreating } = useDesignSystemCreate()
  const rows = useDashboardList()
  const [editing, setEditing] = useState<string | null>(null)
  const [removing, setRemoving] = useState<DashboardTopicItem | null>(null)
  const list = useQuery(
    api.topics.list.queryOptions(
      { q: rows.search, ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const refresh = () => void queryClient.invalidateQueries(api.topics.pathFilter())
  const create = useMutation(
    api.topics.create.mutationOptions({
      onSuccess: (topic) => {
        refresh()
        toast.success(m['dashboard.topics.topicCreated'](), {
          description: m['dashboard.topics.sendABroadcastOn']({ name: topic.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.topics.topicNotCreated']()),
    }),
  )
  const remove = useMutation(
    api.topics.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(m['dashboard.topics.topicDeleted'](), {
          description: m['dashboard.topics.readersNoLongerSee'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.topics.topicNotDeleted']()),
    }),
  )

  return (
    <ShellPage
      title={DASHBOARD_TOPICS_TITLE()}
      description={DASHBOARD_TOPICS_DESCRIPTION()}
      contentLabel={m['dashboard.topics.results']()}
      tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.TOPICS} />}
      actions={
        <ActionButton
          size="sm"
          keys={DASHBOARD_ACTION_KEYS}
          data-demo="new-topic"
          onClick={() => setCreating(true)}
        >
          <Plus />
          {DASHBOARD_TOPIC_NEW()}
        </ActionButton>
      }
      toolbar={
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={DASHBOARD_TOPICS_SEARCH_LABEL()}
          placeholder={DASHBOARD_TOPICS_SEARCH_PLACEHOLDER()}
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={list.data?.data.map(topicItemOf)}
          columns={[
            ...DASHBOARD_TOPIC_COLUMNS(),
            dashboardActionsColumn<DashboardTopicItem>((row) => (
              <DashboardRowMenu
                label={m['dashboard.topics.actionsFor']({ name: row.name })}
                actions={[
                  {
                    id: 'edit',
                    label: m['dashboard.topics.edit'](),
                    icon: PencilSimple,
                    onSelect: () => setEditing(row.id),
                  },
                  {
                    id: 'delete',
                    label: m['dashboard.topics.delete'](),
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
          rowLabel={(row) => row.name}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          empty={rows.search ? DASHBOARD_NO_MATCHES() : DASHBOARD_TOPICS_BLANK()}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.topics.topics']()}
        />
      </div>

      <DashboardCreateDialog
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_TOPIC_NEW()}
        description={DASHBOARD_TOPIC_NEW_DESCRIPTION()}
        fields={dashboardTopicFields()}
        submitLabel={DASHBOARD_TOPIC_NEW_SUBMIT()}
        onCreate={(values) =>
          create.mutateAsync({
            name: values.name ?? '',
            description: values.description ?? '',
            defaultSubscription:
              values.defaultSubscription === DASHBOARD_TOPIC_CHOICES.OPT_OUT
                ? DASHBOARD_TOPIC_CHOICES.OPT_OUT
                : DASHBOARD_TOPIC_CHOICES.OPT_IN,
            visibility:
              values.visibility === DASHBOARD_TOPIC_VISIBILITIES.PRIVATE
                ? DASHBOARD_TOPIC_VISIBILITIES.PRIVATE
                : DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
          })
        }
      />

      <DashboardTopicEdit id={editing} onClose={() => setEditing(null)} />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.topics.delete2']({
          value: removing?.name ?? m['dashboard.topics.thisTopic'](),
        })}
        description={m['dashboard.topics.readersNoLongerSee2']()}
        actionLabel={m['dashboard.topics.deleteTopic']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
