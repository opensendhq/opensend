import { ADMIN_MEMBER_COLUMNS } from '@/constants/admin-columns'
import { adminMemberItem } from '@/lib/admin-rows'
import type { AdminWorkspacePartProps } from '@/types/interfaces/admin-data'
import { UsersThree } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminWorkspaceMembers({ workspace, loading }: AdminWorkspacePartProps) {
  return (
    <DataTable
      items={workspace?.memberList.map(adminMemberItem)}
      columns={ADMIN_MEMBER_COLUMNS()}
      itemKey={(row) => row.id}
      isLoading={loading}
      rowHref={(row) =>
        row.userId ? fillPath(ADMIN_APP_PATHS.USER, { id: row.userId }) : undefined
      }
      rowLabel={(row) => row.email}
      empty={{
        icon: UsersThree,
        title: m['admin.workspace.membersEmptyTitle'](),
        description: m['admin.workspace.membersEmptyDescription'](),
      }}
    />
  )
}
