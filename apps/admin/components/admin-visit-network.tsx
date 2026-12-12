import { ADMIN_NETWORK_VISIT_COLUMNS, ADMIN_VISIT_ACCOUNT_COLUMNS } from '@/constants/admin-columns'
import {
  ADMIN_NETWORK_PAGE_SIZE,
  ADMIN_NETWORK_RANGE,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_STACK_CLASS,
} from '@/constants/admin-data'
import { adminVisitsRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminVisitAccountItem, adminVisitItem } from '@/lib/admin-rows'
import type { AdminVisitNetworkProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { Footprints, UsersThree, WifiSlash } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY, ADMIN_VISIT_KINDS } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { PageLink } from '@repo/ui/components/page-link'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Skeleton } from '@repo/ui/components/skeleton'
import { useQuery } from '@tanstack/react-query'

export function AdminVisitNetwork({ visit, loading }: AdminVisitNetworkProps) {
  const address = visit?.ip ?? ''
  const query: AdminQuery = {
    [ADMIN_QUERY.NETWORK]: address,
    [ADMIN_QUERY.RANGE]: ADMIN_NETWORK_RANGE,
    [ADMIN_QUERY.KIND]: ADMIN_VISIT_KINDS.ALL,
    [ADMIN_QUERY.LIMIT]: String(ADMIN_NETWORK_PAGE_SIZE),
  }
  const visits = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.VISITS, query],
    queryFn: () => adminDataOf(adminVisitsRead(query)),
    enabled: Boolean(address),
  })

  if (loading || !visit) return <Skeleton className="rounded-surface h-64 w-full" />
  if (!address) {
    return (
      <EmptySlot
        framed
        icon={WifiSlash}
        title={m['admin.visit.noAddressTitle']()}
        description={m['admin.visit.noAddressDescription']()}
      />
    )
  }

  const everyVisit = `${ADMIN_APP_PATHS.VISITS}?${new URLSearchParams({
    [ADMIN_QUERY.NETWORK]: address,
    [ADMIN_QUERY.RANGE]: ADMIN_NETWORK_RANGE,
    [ADMIN_QUERY.KIND]: ADMIN_VISIT_KINDS.ALL,
  })}`

  return (
    <div className={ADMIN_STACK_CLASS}>
      <div>
        <SectionHeading
          title={m['admin.visit.accountsTitle']()}
          description={m['admin.visit.accountsDescription']()}
        />
        <DataTable
          items={visit.network.accounts.map(adminVisitAccountItem)}
          columns={ADMIN_VISIT_ACCOUNT_COLUMNS()}
          itemKey={(row) => row.id}
          rowHref={(row) => fillPath(ADMIN_APP_PATHS.USER, { id: row.id })}
          rowLabel={(row) => row.account}
          empty={{
            icon: UsersThree,
            title: m['admin.visit.accountsEmptyTitle'](),
            description: m['admin.visit.accountsEmptyDescription'](),
          }}
        />
      </div>
      <div>
        <SectionHeading
          title={m['admin.visit.visitsTitle']()}
          description={m['admin.visit.visitsDescription']()}
          action={
            <Button asChild variant="outline" size="sm">
              <PageLink to={everyVisit}>{m['admin.visit.allVisits']()}</PageLink>
            </Button>
          }
        />
        <DataTable
          items={visits.data?.data.map(adminVisitItem)}
          columns={ADMIN_NETWORK_VISIT_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={visits.isPending}
          isError={visits.isError}
          onRetry={() => void visits.refetch()}
          rowHref={(row) => (row.id === visit.id ? undefined : fillPath(ADMIN_APP_PATHS.VISIT, { id: row.id }))}
          rowCurrent={(row) => row.id === visit.id}
          rowLabel={(row) => row.page}
          empty={{
            icon: Footprints,
            title: m['admin.visits.emptyTitle'](),
            description: m['admin.visits.emptyDescription'](),
          }}
        />
      </div>
    </div>
  )
}
