import { DashboardStatus } from '@/components/dashboard/dashboard-status'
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
import {
  DASHBOARD_PLAN_SUFFIX,
  DASHBOARD_VIEWER_FAILED,
  DASHBOARD_VIEWER_LOADING,
  DASHBOARD_WORKSPACE_CAPTION,
  DASHBOARD_WORKSPACE_FAILED,
  DASHBOARD_WORKSPACE_FAILED_CAPTION,
  DASHBOARD_WORKSPACE_LOADING,
} from '@/constants/dashboard-live'
import { DASHBOARD_PATH } from '@/constants/design-system-pages'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-settings'
import { dashboardWorkspaceGroups } from '@/constants/dashboard-settings-tabs'
import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { DASHBOARD_SENDING_LIMITS } from '@repo/api/constants/dashboard-plans'
import { limitItemOf } from '@/lib/dashboard-rows'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import type { DashboardSidebarProps } from '@/types/interfaces/dashboard'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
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
import type { ShellUser, ShellWorkspace } from '@repo/ui/types/interfaces/shell'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

export function DashboardSidebar({ activeId, onSearch }: DashboardSidebarProps) {
  const { collapsed } = useShell()
  const api = useDashboard()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const current = useDashboardWorkspace()
  const workspace = current.data
  const failed = current.isError && !workspace
  const account = useQuery(api.account.get.queryOptions({})).data
  const workspaces: ShellWorkspace[] = account?.workspaces.length
    ? account.workspaces.map((entry) => ({
        id: entry.id,
        name: entry.name,
        caption: entry.role ? DASHBOARD_SETTINGS_ROLE_DETAILS[entry.role].label : undefined,
      }))
    : [
        {
          id: workspace?.id ?? DASHBOARD_WORKSPACE_ID,
          name: workspace?.name ?? (failed ? DASHBOARD_WORKSPACE_FAILED : DASHBOARD_WORKSPACE_LOADING),
          caption: failed ? DASHBOARD_WORKSPACE_FAILED_CAPTION : DASHBOARD_WORKSPACE_CAPTION,
        },
      ]
  const user: ShellUser = workspace
    ? {
        id: workspace.viewer.email,
        name: workspace.viewer.name,
        email: workspace.viewer.email,
        imageUrl: workspace.viewer.image,
      }
    : failed
      ? DASHBOARD_VIEWER_FAILED
      : DASHBOARD_VIEWER_LOADING

  const openWorkspace = (next: ShellWorkspace) => {
    if (next.id === workspace?.id) return
    chooseWorkspace(next.id)
    void navigate(DASHBOARD_PATH)
    void queryClient.invalidateQueries()
  }

  const signOut = () => {
    void dashboardAuth.signOut().finally(() => {
      chooseWorkspace(null)
      queryClient.clear()
      void navigate(dashboardSignInPath(), { replace: true })
    })
  }

  const userActions = DASHBOARD_USER_ACTIONS.map((action) => {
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
    pathname === DASHBOARD_PATH || pathname === dashboardPath(DASHBOARD_DEFAULT_SCREEN)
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
    <ShellSidebar
      header={
        <>
          <ShellBrand
            href={atRoot ? DASHBOARD_SITE_HREF : DASHBOARD_PATH}
            label={atRoot ? DASHBOARD_BRAND_SITE : DASHBOARD_BRAND_HOME}
            logo={<ProductLogo className="h-[22px]" />}
            mark={<ProductMark className="h-5" />}
            actions={<ThemeSwitch />}
          />
          <ShellWorkspaceSwitcher
            workspaces={workspaces}
            currentId={workspace?.id ?? workspaces[0]?.id ?? DASHBOARD_WORKSPACE_ID}
            onSelect={openWorkspace}
            groups={groups}
            heading="Workspaces"
            aria-label="Switch workspace"
          />
          <ShellSearchButton label="Search" onClick={onSearch} />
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
            aria-label="Account menu"
          />
        </>
      }
    >
      <ShellNav aria-label="Workspace" groups={DASHBOARD_NAV} activeId={activeId} />
    </ShellSidebar>
  )
}
