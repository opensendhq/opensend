import { DashboardStatus } from '@/components/dashboard/dashboard-status'
import { DashboardWorkspaceCreateDialog } from '@/components/dashboard/dashboard-workspace-create-dialog'
import { m } from '@repo/messages/paraglide/messages'
import { statusPageHref } from '@repo/ui/lib/site-urls'
import {
  DASHBOARD_BRAND_HOME,
  DASHBOARD_BRAND_SITE,
  DASHBOARD_DEFAULT_SCREEN,
  DASHBOARD_NAV,
  DASHBOARD_SCREENS,
  DASHBOARD_SETTINGS_TAB_IDS,
  DASHBOARD_SETTINGS_TAB_PARAM,
  DASHBOARD_SIGN_OUT_ACTION,
  DASHBOARD_STATUS_ACTION,
  DASHBOARD_USER_ACTIONS,
  DASHBOARD_WORKSPACE_ID,
  dashboardPath,
  dashboardSettingsPath,
} from '@/constants/dashboard'
import { DASHBOARD_SITE_HREF } from '@/constants/dashboard-root'
import { brandTargetOf } from '@/lib/web-surface'
import {
  DASHBOARD_LIVE_MS,
  DASHBOARD_PLAN_SUFFIX,
  DASHBOARD_VIEWER_FAILED,
  DASHBOARD_VIEWER_LOADING,
  DASHBOARD_WORKSPACE_CAPTION,
  DASHBOARD_WORKSPACE_FAILED,
  DASHBOARD_WORKSPACE_FAILED_CAPTION,
  DASHBOARD_WORKSPACE_LOADING,
} from '@/constants/dashboard-live'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-settings'
import {
  DASHBOARD_WORKSPACE_CREATE_ACTION,
  DASHBOARD_WORKSPACE_CREATE_ACTION_ID,
  DASHBOARD_WORKSPACE_UNPAID_CAPTION,
} from '@/constants/dashboard-workspace-copy'
import {
  DASHBOARD_INVITATIONS_ACTION,
  DASHBOARD_INVITATIONS_ACTION_ID,
  dashboardInvitationsWaiting,
} from '@/constants/dashboard-invitations'
import { dashboardWorkspaceGroups } from '@/constants/dashboard-settings-tabs'
import { useDashboardInvitations } from '@/hooks/use-dashboard-invitations'
import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { DASHBOARD_SENDING_LIMITS } from '@repo/api/constants/dashboard-plans'
import { limitItemOf } from '@/lib/dashboard-rows'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import type { DashboardSidebarProps } from '@/types/interfaces/dashboard'
import { EnvelopeSimple, Plus } from '@phosphor-icons/react'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import { DASHBOARD_ACTOR_KINDS } from '@repo/api/constants/dashboard-sets'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { ProductMark } from '@repo/ui/components/product-mark'
import { ShellBrand } from '@repo/ui/components/shell/shell-brand'
import { ShellNav } from '@repo/ui/components/shell/shell-nav'
import { ShellSearchButton } from '@repo/ui/components/shell/shell-search-button'
import { ShellSidebar } from '@repo/ui/components/shell/shell-sidebar'
import { ShellUserMenu } from '@repo/ui/components/shell/shell-user-menu'
import { ShellWorkspaceSwitcher } from '@repo/ui/components/shell/shell-workspace-switcher'
import { PlanUsage } from '@repo/ui/components/plan-usage'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { useShell } from '@repo/ui/hooks/use-shell'
import type {
  ShellMenuAction,
  ShellUser,
  ShellWorkspace,
} from '@repo/ui/types/interfaces/shell'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

export function DashboardSidebar({ activeId, onSearch }: DashboardSidebarProps) {
  const nav = useMemo(() => DASHBOARD_NAV(), [])
  const { collapsed } = useShell()
  const api = useDashboard()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const current = useDashboardWorkspace()
  const workspace = current.data
  const failed = current.isError && !workspace
  const person = workspace?.viewer.kind === DASHBOARD_ACTOR_KINDS.SESSION
  const waiting = useDashboardInvitations(person).data?.invitations.length ?? 0
  const [creating, setCreating] = useState(false)
  const account = useQuery(
    api.account.get.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  ).data
  const workspaces: ShellWorkspace[] = account?.workspaces.length
    ? account.workspaces.map((entry) => ({
        id: entry.id,
        name: entry.name,
        caption:
          (entry.id === workspace?.id ? workspace.plan.id : entry.plan) === DASHBOARD_UNPAID_PLAN.id
            ? DASHBOARD_WORKSPACE_UNPAID_CAPTION()
            : waiting > 0
              ? dashboardInvitationsWaiting(waiting)
              : entry.role
                ? DASHBOARD_SETTINGS_ROLE_DETAILS[entry.role].label()
                : undefined,
        imageUrl: entry.image,
      }))
    : [
        {
          id: workspace?.id ?? DASHBOARD_WORKSPACE_ID,
          name: workspace?.name ?? (failed ? DASHBOARD_WORKSPACE_FAILED() : DASHBOARD_WORKSPACE_LOADING()),
          caption: failed ? DASHBOARD_WORKSPACE_FAILED_CAPTION() : DASHBOARD_WORKSPACE_CAPTION(),
          imageUrl: workspace?.image,
        },
      ]
  const invitationActions: ShellMenuAction[] =
    waiting > 0
      ? [
          {
            id: DASHBOARD_INVITATIONS_ACTION_ID,
            label: DASHBOARD_INVITATIONS_ACTION(),
            icon: EnvelopeSimple,
            href: APP_PATHS.DASHBOARD_INVITATION,
            mark: (
              <span className="text-muted-foreground ms-auto font-mono text-xs tabular-nums">
                <AnimatedNumber value={waiting} />
              </span>
            ),
          },
        ]
      : []
  const workspaceActions: ShellMenuAction[] = person
    ? [
        ...invitationActions,
        {
          id: DASHBOARD_WORKSPACE_CREATE_ACTION_ID,
          label: DASHBOARD_WORKSPACE_CREATE_ACTION(),
          icon: Plus,
          onSelect: () => setCreating(true),
        },
      ]
    : []
  const user: ShellUser = workspace
    ? {
        id: workspace.viewer.email,
        name: workspace.viewer.name,
        email: workspace.viewer.email,
        imageUrl: workspace.viewer.image,
      }
    : failed
      ? DASHBOARD_VIEWER_FAILED()
      : DASHBOARD_VIEWER_LOADING()

  const openWorkspace = (next: ShellWorkspace) => {
    if (next.id === workspace?.id) return
    chooseWorkspace(next.id)
    void navigate(APP_PATHS.DASHBOARD)
    void queryClient.invalidateQueries()
  }

  const signOut = () => {
    void dashboardAuth.signOut().finally(() => {
      chooseWorkspace(null)
      queryClient.clear()
      void navigate(dashboardSignInPath(), { replace: true })
    })
  }

  const userActions = DASHBOARD_USER_ACTIONS().map((action) => {
    if (action.id === DASHBOARD_SIGN_OUT_ACTION) return { ...action, onSelect: signOut }
    if (action.id !== DASHBOARD_STATUS_ACTION) return action
    return {
      ...action,
      href: statusPageHref(),
      mark: <DashboardStatus services={workspace?.services} />,
    }
  })

  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const atRoot =
    pathname === APP_PATHS.DASHBOARD || pathname === dashboardPath(DASHBOARD_DEFAULT_SCREEN)
  const brand = brandTargetOf(atRoot)
  const tab =
    activeId === DASHBOARD_SCREENS.SETTINGS
      ? (params.get(DASHBOARD_SETTINGS_TAB_PARAM) ??
        DASHBOARD_SETTINGS_TAB_IDS.USAGE)
      : null
  const settingsTabs = useDashboardSettingsTabs()
  const ownServer = settingsTabs.some((entry) => entry.id === DASHBOARD_SETTINGS_TAB_IDS.SERVER)
  const groups = dashboardWorkspaceGroups(settingsTabs).map((group) => ({
    ...group,
    actions: group.actions.map((action) => ({ ...action, current: action.id === tab })),
  }))

  return (
    <>
      <ShellSidebar
        header={
        <>
          <ShellBrand
            href={brand}
            label={brand === DASHBOARD_SITE_HREF ? DASHBOARD_BRAND_SITE() : DASHBOARD_BRAND_HOME()}
            logo={<ProductLogo className="h-[22px]" />}
            mark={<ProductMark className="h-5" />}
            actions={<ThemeSwitch />}
          />
          <ShellWorkspaceSwitcher
            workspaces={workspaces}
            currentId={workspace?.id ?? workspaces[0]?.id ?? DASHBOARD_WORKSPACE_ID}
            onSelect={openWorkspace}
            actions={workspaceActions}
            groups={groups}
            heading={m['dashboard.sidebar.workspaces']()}
            aria-label={m['dashboard.sidebar.switchWorkspace']()}
          />
          <ShellSearchButton label={m['dashboard.sidebar.search']()} onClick={onSearch} />
        </>
      }
      footer={
        <>
          {collapsed || !workspace ? null : (
            <PlanUsage
              plan={`${workspace.plan.name} ${DASHBOARD_PLAN_SUFFIX}`}
              items={workspace.limits
                .filter((limit) => DASHBOARD_SENDING_LIMITS.some((id) => id === limit.id))
                .map(limitItemOf)}
              href={dashboardSettingsPath(
                ownServer ? DASHBOARD_SETTINGS_TAB_IDS.SERVER : DASHBOARD_SETTINGS_TAB_IDS.BILLING,
              )}
            />
          )}
          <ShellUserMenu
            user={user}
            actions={userActions}
            aria-label={m['dashboard.sidebar.accountMenu']()}
          />
        </>
      }
    >
      <ShellNav aria-label={m['dashboard.sidebar.workspace']()} groups={nav} activeId={activeId} />
      </ShellSidebar>
      <DashboardWorkspaceCreateDialog open={creating} onOpenChange={setCreating} />
    </>
  )
}
