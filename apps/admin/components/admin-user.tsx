import { AdminSystemMailList } from '@/components/admin-system-mail-list'
import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminUserActivity } from '@/components/admin-user-activity'
import { AdminUserProfile } from '@/components/admin-user-profile'
import { AdminUserSessions } from '@/components/admin-user-sessions'
import { AdminUserVisits } from '@/components/admin-user-visits'
import { AdminUserWorkspaces } from '@/components/admin-user-workspaces'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_USER_TABS } from '@/constants/admin-data'
import { ADMIN_USER_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { adminUserRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminUserFacts } from '@/lib/admin-facts'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminUser() {
  const { id = '' } = useParams()
  const tabs = useAdminTab(valuesOf(ADMIN_USER_TABS), ADMIN_USER_TABS.OVERVIEW)
  const user = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USER, id],
    queryFn: () => adminDataOf(adminUserRead(id)),
  })

  if (user.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.user.eyebrow']()}
        title={m['admin.user.missingTitle']()}
        description={m['admin.user.missingDescription']()}
        backLabel={m['admin.user.back']()}
        backHref={ADMIN_APP_PATHS.USERS}
      />
    )
  }
  if (user.isError && !user.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.user.eyebrow']()}
        message={adminReachText(user.error)}
        backLabel={m['admin.user.back']()}
        backHref={ADMIN_APP_PATHS.USERS}
        onRetry={() => void user.refetch()}
      />
    )
  }

  const data = user.data

  return (
    <AdminEntityPage
      eyebrow={m['admin.user.eyebrow']()}
      description={m['admin.user.description']()}
      title={data ? data.name || data.email : undefined}
      loadingTitle={m['admin.user.loading']()}
      badges={
        <>
          {data?.admin ? <Badge variant="info">{m['admin.users.admin']()}</Badge> : null}
          {data && !data.verified ? (
            <Badge variant="warning">{m['admin.user.unverified']()}</Badge>
          ) : null}
        </>
      }
      facts={adminUserFacts(data)}
      tabs={ADMIN_USER_TAB_ITEMS}
      tabsLabel={m['admin.user.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_USER_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_USER_TABS.WORKSPACES ? (
        <AdminUserWorkspaces user={data} loading={user.isPending} />
      ) : null}
      {tabs.tab === ADMIN_USER_TABS.PROFILE ? (
        <AdminUserProfile user={data} loading={user.isPending} />
      ) : null}
      {tabs.tab === ADMIN_USER_TABS.SESSIONS ? (
        <AdminUserSessions user={data} loading={user.isPending} />
      ) : null}
      {tabs.tab === ADMIN_USER_TABS.VISITS ? <AdminUserVisits userId={id} /> : null}
      {tabs.tab === ADMIN_USER_TABS.ACTIVITY ? <AdminUserActivity userId={id} /> : null}
      {tabs.tab === ADMIN_USER_TABS.MAIL && data ? (
        <AdminSystemMailList recipient={data.email} />
      ) : null}
    </AdminEntityPage>
  )
}
