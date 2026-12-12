import { AdminPager } from '@/components/admin-pager'
import { ADMIN_USER_VISIT_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { useAdminList } from '@/hooks/use-admin-list'
import { adminUserVisitsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminVisitItem } from '@/lib/admin-rows'
import type { AdminUserVisitsProps } from '@/types/interfaces/admin-data'
import { Footprints } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function AdminUserVisits({ userId }: AdminUserVisitsProps) {
  const rows = useAdminList()
  const visits = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USER_VISITS, userId, rows.window],
    queryFn: () => adminDataOf(adminUserVisitsRead(userId, rows.window)),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="grid gap-3">
      <DataTable
        items={visits.data?.data.map(adminVisitItem)}
        columns={ADMIN_USER_VISIT_COLUMNS()}
        itemKey={(row) => row.id}
        isLoading={visits.isPending}
        isError={visits.isError}
        onRetry={() => void visits.refetch()}
        rowHref={(row) => fillPath(ADMIN_APP_PATHS.VISIT, { id: row.id })}
        rowLabel={(row) => row.at}
        empty={{
          icon: Footprints,
          title: m['admin.visits.emptyTitle'](),
          description: m['admin.visits.emptyDescription'](),
        }}
      />
      <AdminPager
        list={rows}
        total={visits.data?.total}
        failed={visits.isError && !visits.data}
        noun={m['admin.user.visitsNoun']()}
      />
    </div>
  )
}
