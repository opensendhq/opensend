import { adminSenderColumns } from '@/constants/admin-columns'
import { adminSenderItem } from '@/lib/admin-rows'
import type { AdminSendersProps } from '@/types/interfaces/admin-data'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { Panel } from '@repo/ui/components/overview/panel'

export function AdminSenders({ senders, loading, wide = false }: AdminSendersProps) {
  const named = new Set(
    (senders ?? []).flatMap((sender) => (sender.name === null ? [] : [sender.workspaceId])),
  )

  return (
    <Panel
      wide={wide}
      title={m['admin.home.senders']()}
      hint={m['admin.home.sendersHint']()}
    >
      <DataTable
        items={senders?.map(adminSenderItem)}
        columns={adminSenderColumns(wide)}
        itemKey={(row) => row.id}
        isLoading={loading}
        rowHref={(row) =>
          named.has(row.id) ? fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: row.id }) : undefined
        }
        rowLabel={(row) => row.name}
        empty={{ title: m['admin.home.sendersEmpty']() }}
      />
    </Panel>
  )
}
