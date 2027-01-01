import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFactLink } from '@/components/admin-fact-link'
import { AdminSendJson } from '@/components/admin-send-json'
import { AdminSendPreview } from '@/components/admin-send-preview'
import { AdminSendText } from '@/components/admin-send-text'
import { AdminSystemMailClicks } from '@/components/admin-system-mail-clicks'
import { AdminSystemMailEvents } from '@/components/admin-system-mail-events'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_SYSTEM_MAIL_TABS } from '@/constants/admin-data'
import { ADMIN_LETTER_LABELS, ADMIN_SYSTEM_MAIL_STATUS_LOOKS } from '@/constants/admin-labels'
import { ADMIN_SYSTEM_MAIL_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { adminSystemMailRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminSystemMailFacts } from '@/lib/admin-facts'
import { adminLabel } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminSystemMail() {
  const { id = '' } = useParams()
  const tabs = useAdminTab(valuesOf(ADMIN_SYSTEM_MAIL_TABS), ADMIN_SYSTEM_MAIL_TABS.OVERVIEW)
  const email = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.SYSTEM_MAIL, id],
    queryFn: () => adminDataOf(adminSystemMailRead(id)),
  })

  if (email.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.systemMail.eyebrow']()}
        title={m['admin.send.missingTitle']()}
        description={m['admin.send.missingDescription']()}
        backLabel={m['admin.systemMail.back']()}
        backHref={ADMIN_APP_PATHS.SYSTEM_MAILS}
      />
    )
  }
  if (email.isError && !email.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.systemMail.eyebrow']()}
        message={adminReachText(email.error)}
        backLabel={m['admin.systemMail.back']()}
        backHref={ADMIN_APP_PATHS.SYSTEM_MAILS}
        onRetry={() => void email.refetch()}
      />
    )
  }

  const data = email.data
  const loading = email.isPending
  const look = data ? ADMIN_SYSTEM_MAIL_STATUS_LOOKS[data.status] : null
  const facts = adminSystemMailFacts(data)?.map((item) => {
    if (item.id === 'letter' && data && Object.hasOwn(ADMIN_LETTER_LABELS, data.letter)) {
      return {
        ...item,
        value: (
          <AdminFactLink to={fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER, { id: data.letter })}>
            {item.value}
          </AdminFactLink>
        ),
      }
    }
    if (item.id === 'workspace' && data?.workspace && data.workspace.name !== null) {
      return {
        ...item,
        value: (
          <AdminFactLink to={fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: data.workspace.id })}>
            {item.value}
          </AdminFactLink>
        ),
      }
    }
    return item
  })

  return (
    <AdminEntityPage
      eyebrow={m['admin.systemMail.eyebrow']()}
      description={m['admin.systemMail.description']()}
      title={data ? data.subject || m['admin.emails.noSubject']() : undefined}
      loadingTitle={m['admin.send.loading']()}
      badges={
        <>
          {look ? <Badge variant={look.badge}>{look.label()}</Badge> : null}
          {data ? (
            <Badge variant="neutral">{adminLabel(ADMIN_LETTER_LABELS, data.letter)}</Badge>
          ) : null}
        </>
      }
      facts={facts ?? null}
      tabs={ADMIN_SYSTEM_MAIL_TAB_ITEMS}
      tabsLabel={m['admin.send.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_SYSTEM_MAIL_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_SYSTEM_MAIL_TABS.PREVIEW ? (
        <AdminSendPreview ours email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SYSTEM_MAIL_TABS.TEXT ? (
        <AdminSendText email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SYSTEM_MAIL_TABS.EVENTS ? (
        <AdminSystemMailEvents email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SYSTEM_MAIL_TABS.CLICKS ? (
        <AdminSystemMailClicks email={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_SYSTEM_MAIL_TABS.JSON ? (
        <AdminSendJson email={data} loading={loading} />
      ) : null}
    </AdminEntityPage>
  )
}
