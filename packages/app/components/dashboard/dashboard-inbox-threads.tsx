import { DashboardThreadRemoveDialog } from '@/components/dashboard/dashboard-thread-remove-dialog'
import {
  DASHBOARD_THREAD_ACTS,
  DASHBOARD_THREAD_DOWN_KEY,
  DASHBOARD_THREAD_EDITS,
  DASHBOARD_THREAD_MENUS,
  DASHBOARD_THREAD_SELECT_KEY,
} from '@/constants/dashboard-threads'
import {
  DASHBOARD_THREAD_COLUMNS,
  dashboardThreadsAwaited,
  dashboardThreadsEmpty,
  dashboardThreadsUnasked,
} from '@/constants/dashboard-thread-lists'
import type {
  DashboardThreadAct,
  DashboardThreadEdit,
  DashboardThreadState,
} from '@/types/types/dashboard-threads'
import {
  focusRowAt,
  threadActsFor,
  threadPath,
  threadRowOf,
  threadUnderFocus,
} from '@/lib/dashboard-threads'
import { DashboardThreadSearchField } from '@/components/dashboard/dashboard-thread-search-field'
import { nothingHasFocus } from '@repo/ui/lib/nothing-has-focus'
import { DashboardComposeDialog } from '@/components/dashboard/dashboard-compose-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { useDashboardThreadFilters } from '@/hooks/use-dashboard-thread-filters'
import { useDashboardThreadChange } from '@/hooks/use-dashboard-thread-change'
import { DashboardLabelDialog } from '@/components/dashboard/dashboard-label-dialog'
import { DashboardInboxShell } from '@/components/dashboard/dashboard-inbox-shell'
import {
  DASHBOARD_THREAD_ACT_LOOKS,
  DASHBOARD_THREAD_MENU_LOOKS,
} from '@/constants/dashboard-thread-copy'
import { useDashboardThreadPicker } from '@/hooks/use-dashboard-thread-picker'
import { useDashboardThreadKeys } from '@/hooks/use-dashboard-thread-keys'
import type { DashboardThreadItem } from '@/types/interfaces/dashboard-threads'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { useDashboardThreadRemove } from '@/hooks/use-dashboard-thread-remove'
import { useDashboardListPlace } from '@/hooks/use-dashboard-list-place'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { useDashboardMembers } from '@/hooks/use-dashboard-members'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { useRowSelection } from '@repo/ui/hooks/use-row-selection'
import { DashboardWriteButton } from '@/components/dashboard/dashboard-write-button'
import { useDashboardInbox } from '@/hooks/use-dashboard-inbox'
import { threadBulkActions } from '@/lib/dashboard-thread-bulk'
import { agentRuns, agentValuesOf } from '@/lib/dashboard-inbox-agent'
import { dashboardInboxPath } from '@/constants/dashboard-inbox-tabs'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { PencilSimpleLine } from '@phosphor-icons/react'
import { cn } from '@repo/ui/lib/utils'
import { useLocation } from 'react-router'
import { useMemo, useState } from 'react'

export function DashboardInboxThreads() {
  const columns = useMemo(() => DASHBOARD_THREAD_COLUMNS(), [])
  const api = useDashboard()
  const { pathname, search } = useLocation()
  const { id, inbox } = useDashboardInbox()
  const { creating, setCreating } = useDesignSystemCreate()
  const workspace = useDashboardWorkspace()
  const members = useDashboardMembers()
  const labels = inbox.data?.labels
  const filters = useDashboardThreadFilters(id, labels)
  const { rows, need } = filters
  const list = useQuery(
    api.threads.list.queryOptions(filters.asked, {
      enabled: filters.ready,
      placeholderData: keepPreviousData,
      refetchInterval: DASHBOARD_LIVE_MS.STEADY,
    }),
  )
  const threads = need ? [] : list.data?.data.map(threadRowOf)
  const ids = threads?.map((thread) => thread.id) ?? []
  const selection = useRowSelection(ids)
  const picker = useDashboardThreadPicker(threads ?? [], selection)
  const picked = (threads ?? []).flatMap((thread) =>
    selection.isSelected(thread.id) ? [thread.state] : [],
  )
  const { change } = useDashboardThreadChange()
  const { remove } = useDashboardThreadRemove()
  const [removing, setRemoving] = useState<readonly DashboardThreadState[]>([])
  const [labelling, setLabelling] = useState<readonly DashboardThreadState[]>([])
  const place = useDashboardListPlace(list.data)
  const { receiving = true, receivingAddress = null } = inbox.data ?? {}
  const awaited = !filters.narrowed && !receiving ? receivingAddress : null

  const keepPlace = ([first]: readonly DashboardThreadState[]): void => {
    if (first) place.keep(ids.indexOf(first.id))
  }

  const alter = async (
    targets: readonly DashboardThreadState[],
    edit: DashboardThreadEdit,
  ): Promise<void> => {
    keepPlace(targets)
    if (!(await change(targets, edit))) place.forget()
  }

  const act = (name: DashboardThreadAct, targets: readonly DashboardThreadState[]) => {
    const edit = DASHBOARD_THREAD_EDITS[name]
    if (edit) {
      void alter(targets, edit)
      return
    }
    keepPlace(targets)
    setRemoving(targets)
  }

  const pressed = (keys: string) => () => {
    const focused = threadUnderFocus(threads ?? [])
    const targets = picked.length > 0 ? picked : focused ? [focused.state] : []
    const name = threadActsFor(targets).find((act) => DASHBOARD_THREAD_ACT_LOOKS[act].keys === keys)
    if (targets.length === 0 || !name) return
    act(name, targets)
    selection.clear()
  }

  useDashboardThreadKeys({
    [DASHBOARD_THREAD_DOWN_KEY]: () => nothingHasFocus() && focusRowAt(0),
    ...Object.fromEntries(
      Object.values(DASHBOARD_THREAD_ACT_LOOKS)
        .filter(({ keys }) => keys !== '')
        .map(({ keys }) => [keys, pressed(keys)]),
    ),
    ...Object.fromEntries(
      valuesOf(DASHBOARD_THREAD_MENUS).map((name) => [
        DASHBOARD_THREAD_MENU_LOOKS[name].keys,
        () => picker.pick(name),
      ]),
    ),
    [DASHBOARD_THREAD_SELECT_KEY]: () => {
      const focused = threadUnderFocus(threads ?? [])
      if (focused) selection.toggle(focused.id)
    },
  })

  return (
    <DashboardInboxShell
      tab={DASHBOARD_INBOX_TABS.THREADS}
      contentLabel={m['dashboard.threads.results']()}
      action={
        <DashboardWriteButton
          keys={DASHBOARD_ACTION_KEYS}
          data-demo="new-email"
          disabled={!inbox.data}
          onClick={() => setCreating(true)}
        >
          <PencilSimpleLine />
          {m['dashboard.threads.newEmail']()}
        </DashboardWriteButton>
      }
      toolbar={
        <>
          <DashboardThreadSearchField value={rows.query} onChange={rows.setQuery} />
          <DashboardFilterSelect
            label={m['dashboard.threads.folder']()}
            value={filters.folder.value}
            onValueChange={rows.first(filters.folder.set)}
            options={filters.folder.options}
          />
          <DashboardFilterSelect
            label={m['dashboard.threads.label']()}
            value={filters.label.value}
            onValueChange={rows.first(filters.label.set)}
            options={filters.label.options}
          />
          <DashboardFilterSelect
            label={m['dashboard.threads.status']()}
            value={filters.status.value}
            onValueChange={rows.first(filters.status.set)}
            options={filters.status.options}
          />
          <DashboardFilterSelect
            label={m['dashboard.threads.assignee']()}
            value={filters.assignee.value}
            onValueChange={rows.first(filters.assignee.set)}
            options={filters.assignee.options}
          />
        </>
      }
    >
      <div
        className={cn('grid gap-3', selection.count > 0 && 'pb-14')}
        data-demo="thread-list"
      >
        <DataTable
          items={threads}
          columns={[
            ...columns,
            dashboardActionsColumn<DashboardThreadItem>((row) => (
              <DashboardRowMenu
                label={m['dashboard.threads.actionsFor']({ subject: row.subject })}
                actions={threadActsFor([row.state]).map((name) => {
                  const { icon, label, keys } = DASHBOARD_THREAD_ACT_LOOKS[name]
                  return {
                    id: name,
                    icon,
                    label: label(),
                    keys,
                    destructive: name === DASHBOARD_THREAD_ACTS.DELETE,
                    onSelect: () => act(name, [row.state]),
                  }
                })}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          isLoading={!need && list.isPending}
          isError={!need && list.isError}
          onRetry={() => void list.refetch()}
          rowHref={(row) => threadPath(row.id, { emailId: row.matchedEmailId })}
          rowState={() => ({ ids, list: `${pathname}${search}` })}
          rowLabel={(row) =>
            row.unread
              ? m['dashboard.threads.openUnread']({ subject: row.subject, people: row.people })
              : m['dashboard.threads.open']({ subject: row.subject, people: row.people })
          }
          selection={selection}
          selectLabel={(row) => m['dashboard.threads.select']({ subject: row.subject })}
          bulkActions={threadBulkActions({
            threads: picked,
            labels: labels ?? [],
            members: members.data?.data ?? [],
            viewer: workspace.data?.viewer.email ?? '',
            picker,
            onAct: (name) => {
              if (name !== DASHBOARD_THREAD_ACTS.DELETE) {
                act(name, picked)
                return
              }
              keepPlace(picked)
              void remove(picked)
            },
            onEdit: (edit) => void alter(picked, edit),
            onNewLabel: () => setLabelling(picked),
          })}
          empty={
            need
              ? dashboardThreadsUnasked(need)
              : awaited
                ? dashboardThreadsAwaited(awaited)
                : dashboardThreadsEmpty(
                    filters.narrowed,
                    filters.shown,
                    inbox.data && !agentRuns(agentValuesOf(inbox.data.agent))
                      ? dashboardInboxPath(id, DASHBOARD_INBOX_TABS.AGENT)
                      : null,
                  )
          }
        />
        <DashboardPager
          list={rows}
          total={need ? undefined : list.data?.total}
          failed={!need && list.isError}
          noun={m['dashboard.threads.noun']()}
        />
      </div>

      <DashboardThreadRemoveDialog threads={removing} onClose={() => setRemoving([])} />
      <DashboardLabelDialog
        inboxId={id}
        labels={labels ?? []}
        label={null}
        open={labelling.length > 0}
        onOpenChange={(open) => {
          if (!open) setLabelling([])
        }}
        onSaved={(label) => void change(labelling, { addLabels: [label.id] })}
        onCloseAutoFocus={picker.goBack}
      />
      {inbox.data ? (
        <DashboardComposeDialog
          inbox={inbox.data}
          open={creating}
          onOpenChange={(open) => setCreating(open)}
        />
      ) : null}
    </DashboardInboxShell>
  )
}
