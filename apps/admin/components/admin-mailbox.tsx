import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFactLink } from '@/components/admin-fact-link'
import { AdminReceivedList } from '@/components/admin-received-list'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { adminMailboxRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminMailboxFacts } from '@/lib/admin-facts'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminMailbox() {
  const { id = '', address = '' } = useParams()
  const mailbox = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.MAILBOX, id, address],
    queryFn: () => adminDataOf(adminMailboxRead(id, address)),
  })

  if (mailbox.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.mailbox.eyebrow']()}
        title={m['admin.mailbox.missingTitle']()}
        description={m['admin.mailbox.missingDescription']()}
        backLabel={m['admin.mailbox.back']()}
        backHref={ADMIN_APP_PATHS.DOMAINS}
      />
    )
  }
  if (mailbox.isError && !mailbox.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.mailbox.eyebrow']()}
        message={adminReachText(mailbox.error)}
        backLabel={m['admin.mailbox.back']()}
        backHref={ADMIN_APP_PATHS.DOMAINS}
        onRetry={() => void mailbox.refetch()}
      />
    )
  }

  const data = mailbox.data
  const facts = adminMailboxFacts(data)?.map((item) => {
    if (item.id === 'domain' && data) {
      return {
        ...item,
        value: (
          <AdminFactLink to={fillPath(ADMIN_APP_PATHS.DOMAIN, { id: data.domainId })}>
            {item.value}
          </AdminFactLink>
        ),
      }
    }
    if (item.id === 'workspace' && data && data.workspaceName !== null) {
      return {
        ...item,
        value: (
          <AdminFactLink to={fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: data.workspaceId })}>
            {item.value}
          </AdminFactLink>
        ),
      }
    }
    return item
  })

  return (
    <AdminEntityPage
      eyebrow={m['admin.mailbox.eyebrow']()}
      description={m['admin.mailbox.description']()}
      title={data?.address}
      loadingTitle={m['admin.mailbox.loading']()}
      facts={facts ?? null}
    >
      <div>
        <SectionHeading
          title={m['admin.mailbox.mailTitle']()}
          description={m['admin.mailbox.mailDescription']()}
        />
        {data ? <AdminReceivedList domainId={id} mailbox={data.address} /> : null}
      </div>
    </AdminEntityPage>
  )
}
