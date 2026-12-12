import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFactLink } from '@/components/admin-fact-link'
import { AdminSendDetails } from '@/components/admin-send-details'
import { AdminSendEvents } from '@/components/admin-send-events'
import { AdminSendJson } from '@/components/admin-send-json'
import { AdminSendPreview } from '@/components/admin-send-preview'
import { AdminSendText } from '@/components/admin-send-text'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_SEND_TABS } from '@/constants/admin-data'
import { ADMIN_EMAIL_STATUS_LOOKS } from '@/constants/admin-labels'
import { ADMIN_SEND_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { adminEmailRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminEmailFacts } from '@/lib/admin-facts'
import { adminLook } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminSend() {
  const { id = '' } = useParams()
  const tabs = useAdminTab(valuesOf(ADMIN_SEND_TABS), ADMIN_SEND_TABS.OVERVIEW)
  const email = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.EMAIL, id],
    queryFn: () => adminDataOf(adminEmailRead(id)),
  })

  if (email.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.send.eyebrow']()}
        title={m['admin.send.missingTitle']()}
        description={m['admin.send.missingDescription']()}
        backLabel={m['admin.send.back']()}
        backHref={ADMIN_APP_PATHS.SENDS}
      />
    )
  }
  if (email.isError && !email.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.send.eyebrow']()}
        message={adminReachText(email.error)}
        backLabel={m['admin.send.back']()}
        backHref={ADMIN_APP_PATHS.SENDS}
        onRetry={() => void email.refetch()}
      />
    )
  }

  const data = email.data
  const loading = email.isPending
  const look = data ? adminLook(ADMIN_EMAIL_STATUS_LOOKS, data.status) : null
  const facts = adminEmailFacts(data)?.map((item) => {
    if (item.id === 'workspace' && data) {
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
      eyebrow={m['admin.send.eyebrow']()}
      description={m['admin.send.description']()}
      title={data ? data.subject || m['admin.emails.noSubject']() : undefined}
      loadingTitle={m['admin.send.loading']()}
      badges={
        <>
          {look ? <Badge variant={look.badge}>{look.label()}</Badge> : null}
          {data?.mode === DASHBOARD_MODES.TEST ? (
            <Badge variant="neutral">{m['admin.emails.test']()}</Badge>
          ) : null}
        </>
      }
      facts={facts ?? null}
      tabs={ADMIN_SEND_TAB_ITEMS}
      tabsLabel={m['admin.send.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_SEND_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_SEND_TABS.PREVIEW ? (
        <AdminSendPreview email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SEND_TABS.TEXT ? <AdminSendText email={data} loading={loading} /> : null}
      {tabs.tab === ADMIN_SEND_TABS.EVENTS ? (
        <AdminSendEvents email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SEND_TABS.DETAILS ? (
        <AdminSendDetails email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SEND_TABS.JSON ? <AdminSendJson email={data} loading={loading} /> : null}
    </AdminEntityPage>
  )
}
