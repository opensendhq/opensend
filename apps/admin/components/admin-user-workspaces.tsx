import { ADMIN_MEMBERSHIP_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_STACK_CLASS } from '@/constants/admin-data'
import { adminMembershipItem } from '@/lib/admin-rows'
import type { AdminUserPartProps } from '@/types/interfaces/admin-data'
import { Buildings, UsersThree } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { SectionHeading } from '@repo/ui/components/section-heading'

export function AdminUserWorkspaces({ user, loading }: AdminUserPartProps) {
  const memberships = user?.memberships ?? []
  const open = new Set(
    memberships.flatMap((entry) => (entry.workspaceName === null ? [] : [entry.workspaceId])),
  )
  const owned = memberships.filter((entry) => entry.role === DASHBOARD_MEMBER_ROLES.OWNER)
  const joined = memberships.filter((entry) => entry.role !== DASHBOARD_MEMBER_ROLES.OWNER)
  const hrefOf = (id: string): string | undefined =>
    open.has(id) ? fillPath(ADMIN_APP_PATHS.WORKSPACE, { id }) : undefined

  return (
    <div className={ADMIN_STACK_CLASS}>
      <div>
        <SectionHeading
          title={m['admin.user.ownsTitle']()}
          description={m['admin.user.ownsDescription']()}
        />
        <DataTable
          items={user ? owned.map(adminMembershipItem) : undefined}
          columns={ADMIN_MEMBERSHIP_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={loading}
          rowHref={(row) => hrefOf(row.id)}
          rowLabel={(row) => row.workspace}
          empty={{
            icon: Buildings,
            title: m['admin.user.ownsEmptyTitle'](),
            description: m['admin.user.ownsEmptyDescription'](),
          }}
        />
      </div>
      <div>
        <SectionHeading
          title={m['admin.user.memberTitle']()}
          description={m['admin.user.memberDescription']()}
        />
        <DataTable
          items={user ? joined.map(adminMembershipItem) : undefined}
          columns={ADMIN_MEMBERSHIP_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={loading}
          rowHref={(row) => hrefOf(row.id)}
          rowLabel={(row) => row.workspace}
          empty={{
            icon: UsersThree,
            title: m['admin.user.memberEmptyTitle'](),
            description: m['admin.user.memberEmptyDescription'](),
          }}
        />
      </div>
    </div>
  )
}
