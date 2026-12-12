import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFacts } from '@/components/admin-facts'
import { AdminVisitNetwork } from '@/components/admin-visit-network'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_VISIT_TABS } from '@/constants/admin-data'
import { ADMIN_VISIT_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { adminVisitRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import {
  adminVisitDeviceFacts,
  adminVisitFacts,
  adminVisitPlaceFacts,
  adminVisitSourceFacts,
} from '@/lib/admin-facts'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { PageLink } from '@repo/ui/components/page-link'
import { Skeleton } from '@repo/ui/components/skeleton'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminVisit() {
  const { id = '' } = useParams()
  const tabs = useAdminTab(valuesOf(ADMIN_VISIT_TABS), ADMIN_VISIT_TABS.OVERVIEW)
  const visit = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.VISIT, id],
    queryFn: () => adminDataOf(adminVisitRead(id)),
  })

  if (visit.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.visit.eyebrow']()}
        title={m['admin.visit.missingTitle']()}
        description={m['admin.visit.missingDescription']()}
        backLabel={m['admin.visit.back']()}
        backHref={ADMIN_APP_PATHS.VISITS}
      />
    )
  }
  if (visit.isError && !visit.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.visit.eyebrow']()}
        message={adminReachText(visit.error)}
        backLabel={m['admin.visit.back']()}
        backHref={ADMIN_APP_PATHS.VISITS}
        onRetry={() => void visit.refetch()}
      />
    )
  }

  const data = visit.data
  const loading = visit.isPending
  const account = data?.userId && data.email ? data.userId : null
  const facts = adminVisitFacts(data)?.map((item) =>
    item.id === 'visitor' && account
      ? {
          ...item,
          value: (
            <PageLink
              to={fillPath(ADMIN_APP_PATHS.USER, { id: account })}
              className="underline-offset-4 hover:underline"
            >
              {item.value}
            </PageLink>
          ),
        }
      : item,
  )

  return (
    <AdminEntityPage
      eyebrow={m['admin.visit.eyebrow']()}
      description={m['admin.visit.description']()}
      title={data ? data.path || m['admin.list.unknown']() : undefined}
      loadingTitle={m['admin.visit.loading']()}
      badges={
        data ? (
          <>
            <Badge variant={data.userId ? 'success' : 'neutral'}>
              {data.userId ? m['admin.visit.signedIn']() : m['admin.visit.anonymous']()}
            </Badge>
            {data.known ? <Badge variant="info">{m['admin.visit.known']()}</Badge> : null}
            {data.bot || data.botReason ? (
              <Badge variant="warning">{m['admin.visit.botBadge']()}</Badge>
            ) : null}
          </>
        ) : null
      }
      facts={facts ?? null}
      tabs={ADMIN_VISIT_TAB_ITEMS}
      tabsLabel={m['admin.visit.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_VISIT_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_VISIT_TABS.NETWORK ? (
        <AdminVisitNetwork visit={data} loading={loading} />
      ) : data ? (
        <AdminFacts
          items={
            tabs.tab === ADMIN_VISIT_TABS.DEVICE
              ? adminVisitDeviceFacts(data)
              : tabs.tab === ADMIN_VISIT_TABS.SOURCE
                ? adminVisitSourceFacts(data)
                : adminVisitPlaceFacts(data)
          }
        />
      ) : (
        <Skeleton className="rounded-surface h-64 w-full" />
      )}
    </AdminEntityPage>
  )
}
