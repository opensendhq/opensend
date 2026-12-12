import { ADMIN_DOMAIN_COLUMNS } from '@/constants/admin-columns'
import { adminDomainItem } from '@/lib/admin-rows'
import type { AdminWorkspacePartProps } from '@/types/interfaces/admin-data'
import { Globe } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function AdminWorkspaceDomains({ workspace, loading }: AdminWorkspacePartProps) {
  return (
    <DataTable
      items={workspace?.domainList.map(adminDomainItem)}
      columns={ADMIN_DOMAIN_COLUMNS()}
      itemKey={(row) => row.id}
      isLoading={loading}
      rowHref={(row) => fillPath(ADMIN_APP_PATHS.DOMAIN, { id: row.id })}
      rowLabel={(row) => row.name}
      empty={{
        icon: Globe,
        title: m['admin.workspace.domainsEmptyTitle'](),
        description: m['admin.workspace.domainsEmptyDescription'](),
      }}
    />
  )
}
