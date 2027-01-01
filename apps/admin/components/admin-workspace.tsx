import { AdminEmailList } from '@/components/admin-email-list'
import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminSending } from '@/components/admin-sending'
import { AdminWorkspaceBilling } from '@/components/admin-workspace-billing'
import { AdminWorkspaceDomains } from '@/components/admin-workspace-domains'
import { AdminWorkspaceMail } from '@/components/admin-workspace-mail'
import { AdminWorkspaceMembers } from '@/components/admin-workspace-members'
import { AdminWorkspaceSettings } from '@/components/admin-workspace-settings'
import { AdminWorkspaceUsage } from '@/components/admin-workspace-usage'
import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE, ADMIN_WORKSPACE_TABS } from '@/constants/admin-data'
import { ADMIN_WORKSPACE_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { adminWorkspaceRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminWorkspaceFacts } from '@/lib/admin-facts'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { adminPlanBadge, adminPlanLabel } from '@/lib/admin-rows'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminWorkspace() {
  const { id = '' } = useParams()
  const tabs = useAdminTab(valuesOf(ADMIN_WORKSPACE_TABS), ADMIN_WORKSPACE_TABS.OVERVIEW)
  const workspace = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.WORKSPACE, id],
    queryFn: () => adminDataOf(adminWorkspaceRead(id)),
  })

  if (workspace.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.workspace.eyebrow']()}
        title={m['admin.workspace.missingTitle']()}
        description={m['admin.workspace.missingDescription']()}
        backLabel={m['admin.workspace.back']()}
        backHref={ADMIN_APP_PATHS.WORKSPACES}
      />
    )
  }
  if (workspace.isError && !workspace.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.workspace.eyebrow']()}
        message={adminReachText(workspace.error)}
        backLabel={m['admin.workspace.back']()}
        backHref={ADMIN_APP_PATHS.WORKSPACES}
        onRetry={() => void workspace.refetch()}
      />
    )
  }

  const data = workspace.data
  const loading = workspace.isPending

  return (
    <AdminEntityPage
      eyebrow={m['admin.workspace.eyebrow']()}
      description={m['admin.workspace.description']()}
      title={data ? data.name || m['admin.workspaces.unnamed']() : undefined}
      loadingTitle={m['admin.workspace.loading']()}
      badges={
        data ? (
          <>
            <Badge variant={adminPlanBadge(data.plan.id)}>
              {adminPlanLabel(data.plan.id, data.plan.name)}
            </Badge>
            {data.plan.held ? (
              <Badge variant="danger">{m['admin.workspace.held']()}</Badge>
            ) : null}
            {data.plan.owes ? (
              <Badge variant="warning">{m['admin.workspace.owes']()}</Badge>
            ) : null}
            {data.plan.cancelsAt ? (
              <Badge variant="warning">{m['admin.workspace.ending']()}</Badge>
            ) : null}
          </>
        ) : null
      }
      facts={adminWorkspaceFacts(data)}
      tabs={ADMIN_WORKSPACE_TAB_ITEMS}
      tabsLabel={m['admin.workspace.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_WORKSPACE_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_WORKSPACE_TABS.USAGE ? (
        <AdminWorkspaceUsage workspace={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.MEMBERS ? (
        <AdminWorkspaceMembers workspace={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.EMAILS ? <AdminEmailList workspaceId={id} /> : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.MAIL ? <AdminWorkspaceMail workspaceId={id} /> : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.DOMAINS ? (
        <AdminWorkspaceDomains workspace={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.SENDING ? (
        <AdminSending
          sending={data?.sending}
          loading={loading}
          description={m['admin.workspace.sendingDescription']()}
        />
      ) : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.BILLING ? (
        <AdminWorkspaceBilling workspace={data} loading={loading} />
      ) : null}
      {tabs.tab === ADMIN_WORKSPACE_TABS.SETTINGS ? (
        <AdminWorkspaceSettings workspace={data} loading={loading} />
      ) : null}
    </AdminEntityPage>
  )
}
