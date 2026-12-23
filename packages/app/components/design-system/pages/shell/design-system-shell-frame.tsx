import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import {
  DASHBOARD_DEFAULT_SCREEN,
  DASHBOARD_USAGE_LIMIT,
  DASHBOARD_USAGE_USED,
  DASHBOARD_USER,
  DASHBOARD_USER_ACTIONS,
  DASHBOARD_WORKSPACE_ACTIONS,
  DASHBOARD_WORKSPACE_ID,
  DASHBOARD_WORKSPACES,
  DESIGN_SYSTEM_SHELL_DEMO_NAV,
  DESIGN_SYSTEM_STUDIO_NAME,
  DESIGN_SYSTEM_STUDIO_PARAM,
  DESIGN_SYSTEM_STUDIO_QUERY,
  dashboardPath,
} from '@/constants/dashboard'
import { DESIGN_SYSTEM_PAGE_IDS } from '@/constants/design-system'
import { designSystemPagePath } from '@/constants/design-system-pages'
import { StudioFigures } from '@repo/ui/components/shell/studio-figures'
import { StudioTitle } from '@repo/ui/components/shell/studio-title'
import { StudioPane } from '@repo/ui/components/shell/studio-pane'
import { Studio } from '@repo/ui/components/shell/studio'
import { Badge } from '@repo/ui/components/badge'
import { ShellWorkspaceSwitcher } from '@repo/ui/components/shell/shell-workspace-switcher'
import { DashboardAsk } from '@/components/dashboard/dashboard-ask'
import { DashboardStatusBar } from '@/components/dashboard/dashboard-status-bar'
import { DASHBOARD_ASK_TITLE } from '@/constants/dashboard-ask'
import { useDesignSystemAsk } from '@/hooks/use-design-system-ask'
import { ShellSearchButton } from '@repo/ui/components/shell/shell-search-button'
import { ShellMobileBar } from '@repo/ui/components/shell/shell-mobile-bar'
import { ShellUserMenu } from '@repo/ui/components/shell/shell-user-menu'
import { ShellSidebar } from '@repo/ui/components/shell/shell-sidebar'
import { ShellCrumbsContext } from '@repo/ui/lib/shell-crumbs-context'
import { ShellBrand } from '@repo/ui/components/shell/shell-brand'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ShellMain } from '@repo/ui/components/shell/shell-main'
import { ShellNav } from '@repo/ui/components/shell/shell-nav'
import { AppShell } from '@repo/ui/components/shell/app-shell'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { ProductMark } from '@repo/ui/components/product-mark'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { UsageMeter } from '@repo/ui/components/usage-meter'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Button } from '@repo/ui/components/button'
import { ArrowsOutSimple } from '@phosphor-icons/react'
import { Link, useSearchParams } from 'react-router'
import { useMemo, useState } from 'react'

export function DesignSystemShellFrame() {
  const workspaces2 = useMemo(() => DASHBOARD_WORKSPACES(), [])
  const workspaceActions = useMemo(() => DASHBOARD_WORKSPACE_ACTIONS(), [])
  const user2 = useMemo(() => DASHBOARD_USER(), [])
  const userActions = useMemo(() => DASHBOARD_USER_ACTIONS(), [])
  const designSystemShellDemoNav = useMemo(() => DESIGN_SYSTEM_SHELL_DEMO_NAV(), [])
  const [activeId, setActiveId] = useState<string>(DASHBOARD_DEFAULT_SCREEN)
  const [workspaceId, setWorkspaceId] = useState(DASHBOARD_WORKSPACE_ID)
  const [name, setName] = useState(DESIGN_SYSTEM_STUDIO_NAME())
  const [asking, setAsking] = useState(false)
  const session = useDesignSystemAsk()
  const [params] = useSearchParams()
  const editing = params.has(DESIGN_SYSTEM_STUDIO_PARAM)
  const here = designSystemPagePath(DESIGN_SYSTEM_PAGE_IDS.SHELL)
  const active = DESIGN_SYSTEM_SHELL_DEMO_NAV().flatMap((group) => group.items).find(
    (item) => item.id === activeId,
  )

  return (
    <div className="rounded-surface h-[600px] overflow-hidden border">
      <AppShell
        mobileLabel="Workspace"
        panel={
          <DashboardAsk
            session={session}
            context={active?.label}
            attachable
            onClose={() => setAsking(false)}
          />
        }
        panelOpen={asking}
        onPanelOpenChange={setAsking}
        panelLabel={DASHBOARD_ASK_TITLE()}
        footer={<DashboardStatusBar asking={asking} onAsk={() => setAsking((open) => !open)} />}
        sidebar={
          <ShellSidebar
            header={
              <>
                <ShellBrand
                  href={`${DASHBOARD_SURFACE_ORIGIN}${dashboardPath(DASHBOARD_DEFAULT_SCREEN)}`}
                  label="Home"
                  logo={<ProductLogo className="h-[22px]" />}
                  mark={<ProductMark className="h-5" />}
                  actions={<ThemeSwitch />}
                />
                <ShellWorkspaceSwitcher
                  workspaces={workspaces2}
                  currentId={workspaceId}
                  onSelect={(workspace) => setWorkspaceId(workspace.id)}
                  actions={workspaceActions}
                  heading="Workspaces"
                  aria-label="Switch workspace"
                />
                <ShellSearchButton label="Search" onClick={() => undefined} />
              </>
            }
            footer={
              <>
                <UsageMeter
                  label="Emails"
                  used={DASHBOARD_USAGE_USED}
                  limit={DASHBOARD_USAGE_LIMIT}
                  className="rounded-lg border p-3"
                />
                <ShellUserMenu
                  user={user2}
                  actions={userActions}
                  aria-label="Account menu"
                />
              </>
            }
          >
            <ShellNav
              aria-label="Workspace"
              groups={designSystemShellDemoNav}
              activeId={activeId}
              onSelect={(item) => setActiveId(item.id)}
            />
          </ShellSidebar>
        }
      >
        <ShellMobileBar menuLabel="Open the navigation">
          <ProductLogo className="h-5" />
        </ShellMobileBar>
        <ShellMain>
          {editing ? (
            <Studio
              label="Example of a studio"
              back={{ href: here, label: active?.label ?? 'Emails', hint: 'Back to the page' }}
              title={<StudioTitle value={name} label="Rename it" onRename={setName} />}
              meta={<Badge variant="outlineMuted">Draft</Badge>}
              actions={<Button size="sm">Publish</Button>}
            >
              <StudioPane
                title="Flow"
                actions={
                  <StudioFigures
                    aria-label="Totals"
                    figures={[
                      { id: 'entered', label: 'Entered', value: '1,204', detail: 'Runs started so far' },
                      { id: 'sent', label: 'Emails sent', value: '3,310' },
                    ]}
                  />
                }
                bodyClassName="bg-background grid place-items-center"
              >
                <EmptySlot
                  size="compact"
                  title="The editor goes here"
                  description="It has the whole window."
                />
              </StudioPane>
            </Studio>
          ) : (
            <ShellCrumbsContext
              value={
                <Breadcrumbs
                  ancestors
                  aria-label="Breadcrumb"
                  items={[{ id: 'workspace', label: 'Acme Mail' }]}
                />
              }
            >
              <ShellPage
                title={active?.label ?? 'Emails'}
                description="Sidebar and page are separate components."
                actions={
                  <Button asChild>
                    <Link to={`${here}${DESIGN_SYSTEM_STUDIO_QUERY}`} preventScrollReset>
                      <ArrowsOutSimple />
                      Open a studio
                    </Link>
                  </Button>
                }
              >
                <EmptySlot
                  framed
                  size="compact"
                  title="Your page goes here"
                  description="Pick a page to start."
                />
              </ShellPage>
            </ShellCrumbsContext>
          )}
        </ShellMain>
      </AppShell>
    </div>
  )
}
