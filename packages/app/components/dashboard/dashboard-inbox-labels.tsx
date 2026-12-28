import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardInboxShell } from '@/components/dashboard/dashboard-inbox-shell'
import { DashboardLabelDialog } from '@/components/dashboard/dashboard-label-dialog'
import { DASHBOARD_LABEL_COLUMNS, DASHBOARD_LABELS_BLANK } from '@/constants/dashboard-inbox-lists'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardApiInboxLabel } from '@/types/types/dashboard-api'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { ActionButton } from '@repo/ui/components/action-button'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { useDashboardInbox } from '@/hooks/use-dashboard-inbox'
import { DataTable } from '@repo/ui/components/data-table'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { labelsInOrder } from '@/lib/dashboard-labels'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardInboxLabels() {
  const columns = useMemo(() => DASHBOARD_LABEL_COLUMNS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { id, inbox } = useDashboardInbox()
  const { creating, setCreating } = useDesignSystemCreate()
  const [editing, setEditing] = useState<DashboardApiInboxLabel | null>(null)
  const [removing, setRemoving] = useState<DashboardApiInboxLabel | null>(null)
  const labels = inbox.data?.labels ?? []

  const remove = useMutation(
    api.labels.remove.mutationOptions({
      onSuccess: () => {
        setRemoving(null)
        void queryClient.invalidateQueries(api.inboxes.pathFilter())
        void queryClient.invalidateQueries(api.threads.pathFilter())
        toast.success(m['dashboard.inbox.labelDeleted'](), {
          description: m['dashboard.inbox.labelDeletedLine'](),
        })
      },
      onError: dashboardFailed(m['dashboard.inbox.labelNotDeleted']()),
    }),
  )

  return (
    <DashboardInboxShell
      tab={DASHBOARD_INBOX_TABS.LABELS}
      contentLabel={m['dashboard.inbox.tabs.labels']()}
      action={
        <ActionButton
          size="sm"
          keys={DASHBOARD_ACTION_KEYS}
          data-demo="new-label"
          disabled={!inbox.data}
          onClick={() => setCreating(true)}
        >
          <Plus />
          {m['dashboard.inbox.newLabel']()}
        </ActionButton>
      }
    >
      <DataTable
        items={inbox.data ? labelsInOrder(labels) : undefined}
        columns={[
          ...columns,
          dashboardActionsColumn<DashboardApiInboxLabel>((row) => (
            <DashboardRowMenu
              label={m['dashboard.inbox.labelActions']({ name: row.name })}
              actions={[
                {
                  id: 'edit',
                  label: m['dashboard.inbox.edit'](),
                  icon: PencilSimple,
                  onSelect: () => setEditing(row),
                },
                {
                  id: 'delete',
                  label: m['dashboard.inbox.delete'](),
                  icon: Trash,
                  destructive: true,
                  onSelect: () => setRemoving(row),
                },
              ]}
            />
          )),
        ]}
        itemKey={(row) => row.id}
        onRowClick={(row) => setEditing(row)}
        rowLabel={(row) => row.name}
        isLoading={inbox.isPending}
        empty={DASHBOARD_LABELS_BLANK(() => setCreating(true))}
      />
      <DashboardLabelDialog
        inboxId={id}
        labels={labels}
        label={editing}
        open={editing !== null || (creating && inbox.data !== undefined)}
        onOpenChange={(open) => {
          if (open) return
          setEditing(null)
          if (creating) setCreating(false)
        }}
      />
      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.inbox.deleteLabelTitle']({
          value: removing?.name ?? m['dashboard.inbox.thisLabel'](),
        })}
        description={m['dashboard.inbox.deleteLabelWarning']()}
        actionLabel={m['dashboard.inbox.deleteLabel']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id, label: removing.id })
        }}
      />
    </DashboardInboxShell>
  )
}
