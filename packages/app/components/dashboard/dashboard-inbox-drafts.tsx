import { DASHBOARD_DRAFT_COLUMNS, DASHBOARD_DRAFTS_BLANK } from '@/constants/dashboard-thread-lists'
import { useDashboardDraftRemove } from '@/hooks/use-dashboard-draft-remove'
import { DashboardDraftRemoveDialog } from '@/components/dashboard/dashboard-draft-remove-dialog'
import { DashboardComposeDialog } from '@/components/dashboard/dashboard-compose-dialog'
import { DashboardInboxShell } from '@/components/dashboard/dashboard-inbox-shell'
import type { DashboardDraftItem } from '@/types/interfaces/dashboard-inboxes'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { PencilSimple, PencilSimpleLine, Trash } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { draftHref, draftRowOf, draftsBulkActions } from '@/lib/dashboard-draft-rows'
import { useRowSelection } from '@repo/ui/hooks/use-row-selection'
import { DashboardWriteButton } from '@/components/dashboard/dashboard-write-button'
import { useDashboardInbox } from '@/hooks/use-dashboard-inbox'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { DASHBOARD_NO_MATCHES } from '@/constants/dashboard-lists'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { SearchField } from '@repo/ui/components/search-field'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { useNavigate } from 'react-router'
import { useMemo, useState } from 'react'

export function DashboardInboxDrafts() {
  const columns = useMemo(() => DASHBOARD_DRAFT_COLUMNS(), [])
  const api = useDashboard()
  const navigate = useNavigate()
  const { id, inbox } = useDashboardInbox()
  const { creating, setCreating } = useDesignSystemCreate()
  const [discarding, setDiscarding] = useState<string | null>(null)
  const rows = useDashboardList()
  const list = useQuery(
    api.drafts.list.queryOptions(
      { q: rows.search, inbox: id, ...rows.window },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const drafts = list.data?.data.map(draftRowOf)
  const selection = useRowSelection(drafts?.map((draft) => draft.id) ?? [])
  const { remove } = useDashboardDraftRemove()

  return (
    <DashboardInboxShell
      tab={DASHBOARD_INBOX_TABS.DRAFTS}
      contentLabel={m['dashboard.drafts.results']()}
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
        <SearchField
          value={rows.query}
          onChange={rows.setQuery}
          aria-label={m['dashboard.drafts.search']()}
          placeholder={m['dashboard.drafts.searchPlaceholder']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <div className={cn('grid gap-3', selection.count > 0 && 'pb-14')} data-demo="draft-list">
        <DataTable
          items={drafts}
          columns={[
            ...columns,
            dashboardActionsColumn<DashboardDraftItem>((row) => (
              <DashboardRowMenu
                label={m['dashboard.drafts.actionsFor']({ subject: row.subject })}
                actions={[
                  {
                    id: 'open',
                    label: m['dashboard.drafts.open'](),
                    icon: PencilSimple,
                    onSelect: () => void navigate(draftHref(row), { viewTransition: true }),
                  },
                  {
                    id: 'discard',
                    label: m['dashboard.drafts.discard'](),
                    icon: Trash,
                    destructive: true,
                    onSelect: () => setDiscarding(row.id),
                  },
                ]}
              />
            )),
          ]}
          itemKey={(row) => row.id}
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => void list.refetch()}
          rowHref={draftHref}
          rowLabel={(row) => m['dashboard.drafts.openNamed']({ subject: row.subject, to: row.to })}
          selection={selection}
          selectLabel={(row) => m['dashboard.drafts.select']({ subject: row.subject })}
          bulkActions={draftsBulkActions(selection.count, async () => {
            await remove(selection.selected)
          })}
          empty={rows.search ? DASHBOARD_NO_MATCHES() : DASHBOARD_DRAFTS_BLANK()}
        />
        <DashboardPager
          list={rows}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.drafts.noun']()}
        />
      </div>

      <DashboardDraftRemoveDialog draftId={discarding} onClose={() => setDiscarding(null)} />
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
