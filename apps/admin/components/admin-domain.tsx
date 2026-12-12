import { AdminDomainEvents } from '@/components/admin-domain-events'
import { AdminDomainMailboxes } from '@/components/admin-domain-mailboxes'
import { AdminDomainRecords } from '@/components/admin-domain-records'
import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFactLink } from '@/components/admin-fact-link'
import { AdminReceivedList } from '@/components/admin-received-list'
import { AdminSending } from '@/components/admin-sending'
import { ADMIN_DOMAIN_TABS, ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { ADMIN_DOMAIN_STATE_LOOKS } from '@/constants/admin-labels'
import { ADMIN_DOMAIN_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { adminDomainRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminDomainFacts } from '@/lib/admin-facts'
import { adminLook } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminDomain() {
  const { id = '' } = useParams()
  const tabs = useAdminTab(valuesOf(ADMIN_DOMAIN_TABS), ADMIN_DOMAIN_TABS.OVERVIEW)
  const domain = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.DOMAIN, id],
    queryFn: () => adminDataOf(adminDomainRead(id)),
  })

  if (domain.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.domain.eyebrow']()}
        title={m['admin.domain.missingTitle']()}
        description={m['admin.domain.missingDescription']()}
        backLabel={m['admin.domain.back']()}
        backHref={ADMIN_APP_PATHS.DOMAINS}
      />
    )
  }
  if (domain.isError && !domain.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.domain.eyebrow']()}
        message={adminReachText(domain.error)}
        backLabel={m['admin.domain.back']()}
        backHref={ADMIN_APP_PATHS.DOMAINS}
        onRetry={() => void domain.refetch()}
      />
    )
  }

  const data = domain.data
  const loading = domain.isPending
  const look = data ? adminLook(ADMIN_DOMAIN_STATE_LOOKS, data.status) : null
  const facts = adminDomainFacts(data)?.map((item) => {
    if (item.id === 'workspace' && data?.workspaceName !== null && data) {
      return {
        ...item,
        value: (
          <AdminFactLink to={fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: data.workspaceId })}>
            {item.value}
          </AdminFactLink>
        ),
      }
    }
    if (item.id === 'owner' && data?.owner?.userId) {
      return {
        ...item,
        value: (
          <AdminFactLink to={fillPath(ADMIN_APP_PATHS.USER, { id: data.owner.userId })}>
            {item.value}
          </AdminFactLink>
        ),
      }
    }
    return item
  })

  return (
    <AdminEntityPage
      eyebrow={m['admin.domain.eyebrow']()}
      description={m['admin.domain.description']()}
      title={data ? data.name || m['admin.list.unknown']() : undefined}
      loadingTitle={m['admin.domain.loading']()}
      badges={look ? <Badge variant={look.badge}>{look.label()}</Badge> : null}
      facts={facts ?? null}
      tabs={ADMIN_DOMAIN_TAB_ITEMS}
      tabsLabel={m['admin.domain.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_DOMAIN_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_DOMAIN_TABS.RECORDS ? (
        <AdminDomainRecords domain={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_DOMAIN_TABS.MAILBOXES ? <AdminDomainMailboxes domainId={id} /> : null}
      {tabs.tab === ADMIN_DOMAIN_TABS.RECEIVED ? <AdminReceivedList domainId={id} /> : null}
      {tabs.tab === ADMIN_DOMAIN_TABS.SENDING ? (
        <AdminSending
          sending={data?.sending}
          loading={loading}
          description={m['admin.domain.sendingDescription']()}
        />
      ) : null}
      {tabs.tab === ADMIN_DOMAIN_TABS.EVENTS ? (
        <AdminDomainEvents domain={data} loading={loading} />
      ) : null}
    </AdminEntityPage>
  )
}
