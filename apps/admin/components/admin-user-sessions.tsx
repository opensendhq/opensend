import { ADMIN_SESSION_COLUMNS } from '@/constants/admin-columns'
import { adminSessionItem } from '@/lib/admin-rows'
import type { AdminUserPartProps } from '@/types/interfaces/admin-data'
import { Devices } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminUserSessions({ user, loading }: AdminUserPartProps) {
  return (
    <DataTable
      items={user?.sessions.map(adminSessionItem)}
      columns={ADMIN_SESSION_COLUMNS()}
      itemKey={(row) => row.id}
      isLoading={loading}
      rowLabel={(row) => row.started}
      empty={{
        icon: Devices,
        title: m['admin.user.sessionsEmptyTitle'](),
        description: m['admin.user.sessionsEmptyDescription'](),
      }}
    />
  )
}
