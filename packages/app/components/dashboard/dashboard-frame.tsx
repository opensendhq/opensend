import { DashboardApiButton } from '@/components/dashboard/dashboard-api-button'
import { DashboardPanelLoading } from '@/components/dashboard/dashboard-panel-loading'
import { DashboardAsk } from '@/components/dashboard/dashboard-ask'
import { DashboardHydrateFallback } from '@/components/dashboard/dashboard-hydrate-fallback'
import { DashboardPlanGate } from '@/components/dashboard/dashboard-plan-gate'
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar'
import { DashboardSignedOut } from '@/components/dashboard/dashboard-signed-out'
import { DashboardStatusBar } from '@/components/dashboard/dashboard-status-bar'
import { DashboardTwoFactorGate } from '@/components/dashboard/dashboard-two-factor-gate'
import { DashboardWelcome } from '@/components/dashboard/dashboard-welcome'
import { DashboardWorkspaceArriving } from '@/components/dashboard/dashboard-workspace-arriving'
import { SiteOffline } from '@/components/site/site-offline'
import {
  DESIGN_SYSTEM_COMMAND_HINTS,
  DESIGN_SYSTEM_COMMAND_HOTKEY,
  DESIGN_SYSTEM_ICON_CONTEXT,
  DESIGN_SYSTEM_SHELL_CLASS,
} from '@/constants/design-system'
import { DASHBOARD_API_PANEL_SELECTOR } from '@/constants/dashboard-api'
import { DASHBOARD_API_PANEL } from '@/constants/dashboard-api-panel'
import { DASHBOARD_ASK_SUGGESTIONS } from '@/constants/dashboard-live'
import { dashboardAskPage } from '@/constants/dashboard-ask'
import { DESIGN_SYSTEM_ASK_HOTKEY } from '@/constants/design-system-ask'
import { DESIGN_SYSTEM_CHART_ACCENT } from '@/constants/design-system-data'
import {
  DASHBOARD_DEFAULT_SCREEN,
  DASHBOARD_PANELS,
  DASHBOARD_SCREEN_PATHS,
  dashboardPath,
} from '@/constants/dashboard'
import {
  DASHBOARD_DOCS_KEY,
  DASHBOARD_GO_KEY,
  DASHBOARD_GO_KEYS,
  DASHBOARD_SHORTCUTS,
  DASHBOARD_SHORTCUTS_KEY,
} from '@/constants/dashboard-commands'
import { DASHBOARD_SCREEN_LIST } from '@/constants/dashboard-screens'
import { DASHBOARD_GATE_UNAUTHORIZED } from '@/constants/dashboard-gate'
import { DASHBOARD_TWO_FACTOR_GATE_KEY } from '@/constants/dashboard-two-factor'
import { useDashboardArrivingWorkspace } from '@/hooks/use-dashboard-arriving-workspace'
import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { useDashboardAsk } from '@/hooks/use-dashboard-ask'
import { dashboardApiScreenOf } from '@/lib/dashboard-api'
import { dashboardTrailOf } from '@/lib/dashboard-screens'
import { dashboardWorkspaceGroups } from '@/constants/dashboard-settings-tabs'
import { dashboardCommands } from '@/lib/design-system-commands'
import { IconContext } from '@phosphor-icons/react'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_MEMBER_ROLES,
} from '@repo/api/constants/dashboard-sets'
import { errorCode, errorData } from '@repo/client/lib/query-errors'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { CommandMenu } from '@repo/ui/components/command-menu'
import { Dialog, DialogContent } from '@repo/ui/components/dialog'
import { ChartSurfaceContext } from '@repo/ui/components/dither-kit/chart-surface-context'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { AppShell } from '@repo/ui/components/shell/app-shell'
import { ShellMain } from '@repo/ui/components/shell/shell-main'
import { ShellMobileBar } from '@repo/ui/components/shell/shell-mobile-bar'
import { ShortcutList } from '@repo/ui/components/shortcut-list'
import { CHART_SURFACES } from '@repo/ui/constants/chart-surface'
import { THEME_SWITCH_WIPE_DELAY_MS } from '@repo/ui/constants/theme-switch'
import { ChartAccentContext } from '@repo/ui/hooks/use-chart-ink'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { useKeyHints } from '@repo/ui/hooks/use-key-hints'
import { useCurrentPage } from '@repo/ui/hooks/use-current-page'
import { useKeySequence } from '@repo/ui/hooks/use-key-sequence'
import { useStoredAnimations } from '@repo/ui/hooks/use-stored-animations'
import { useThemeTransition } from '@repo/ui/hooks/use-theme-transition'
import { overlayIsOpen } from '@repo/ui/lib/action-button'
import { ShellActionsContext } from '@repo/ui/lib/shell-actions-context'
import { ShellCrumbsContext } from '@repo/ui/lib/shell-crumbs-context'
import type { DashboardPanel } from '@/types/types/dashboard'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import { Outlet, matchPath, useLocation, useNavigate } from 'react-router'

export function DashboardFrame() {
  const designSystemCommandHints = useMemo(() => DESIGN_SYSTEM_COMMAND_HINTS(), [])
  const shortcuts = useMemo(() => DASHBOARD_SHORTCUTS(), [])
  const askSuggestions = useMemo(() => DASHBOARD_ASK_SUGGESTIONS(), [])
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)
  const { switchTo } = useThemeTransition()
  const animations = useStoredAnimations()
  const keyHints = useKeyHints()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [searching, setSearching] = useState(false)
  const [panel, setPanel] = useState<DashboardPanel | null>(null)
  const [helping, setHelping] = useState(false)
  const asking = panel === DASHBOARD_PANELS.ASK
  const reading = panel === DASHBOARD_PANELS.DOCS
  const toggle = (which: DashboardPanel) => setPanel((open) => (open === which ? null : which))
  const session = useDashboardAsk()
  const workspace = useDashboardWorkspace()
  const arriving = useDashboardArrivingWorkspace()
  const settingsTabs = useDashboardSettingsTabs()
  const main = useRef<HTMLElement>(null)
  const askButton = useRef<HTMLButtonElement>(null)

  const closeAsk = () => {
    setPanel(null)
    askButton.current?.focus()
  }

  useHotkeys(DESIGN_SYSTEM_COMMAND_HOTKEY, () => setSearching(true), {
    preventDefault: true,
    enableOnFormTags: true,
  })

  useHotkeys(DESIGN_SYSTEM_ASK_HOTKEY, () => toggle(DASHBOARD_PANELS.ASK), {
    preventDefault: true,
    enableOnFormTags: true,
  })

  useHotkeys(DASHBOARD_SHORTCUTS_KEY, () => setHelping(true), {
    useKey: true,
    preventDefault: true,
  })

  const isCurrent = useCurrentPage()
  const going = useKeySequence(DASHBOARD_GO_KEY, (key) => {
    const target = DASHBOARD_GO_KEYS[key]
    if (!target || overlayIsOpen()) return false
    if (!isCurrent(dashboardPath(target))) {
      void navigate(dashboardPath(target), { viewTransition: true })
    }
    return true
  })

  useEffect(() => {
    main.current?.scrollTo({ top: 0 })
  }, [pathname])

  const entry =
    DASHBOARD_SCREEN_LIST.find((candidate) =>
      matchPath({ path: DASHBOARD_SCREEN_PATHS[candidate.id], end: true }, pathname),
    ) ?? DASHBOARD_SCREEN_LIST.find((candidate) => candidate.id === DASHBOARD_DEFAULT_SCREEN)
  const documented = entry ? dashboardApiScreenOf(entry) : null

  useHotkeys(
    DASHBOARD_DOCS_KEY,
    (event) => {
      const inside =
        event.target instanceof Element &&
        event.target.closest(DASHBOARD_API_PANEL_SELECTOR) !== null
      if (!documented || event.defaultPrevented || going()) return
      if (overlayIsOpen() && !inside) return
      event.preventDefault()
      toggle(DASHBOARD_PANELS.DOCS)
    },
    { useKey: true },
  )

  if (!entry) return null

  const place = DASHBOARD_SCREEN_LIST.find((candidate) => candidate.id === entry.nav)
  const crumbs = dashboardTrailOf(entry)
  const commands = dashboardCommands({
    screen: entry.nav,
    settings: dashboardWorkspaceGroups(settingsTabs),
    animations: animations.systemStill ? undefined : animations.on,
    keystrokes: keyHints.shown,
    onAnimations: () => animations.setOn(!animations.on),
    onKeystrokes: () => keyHints.setShown(!keyHints.shown),
    onTheme: (theme) => {
      setTimeout(() => switchTo(theme), THEME_SWITCH_WIPE_DELAY_MS)
    },
    onShortcuts: () => setHelping(true),
    onDocs: () => setPanel(DASHBOARD_PANELS.DOCS),
  })
  const unreachable = !workspace.data && workspace.errorUpdatedAt > 0

  if (workspace.isPending && !unreachable) return <DashboardHydrateFallback />
  if (workspace.isError && errorCode(workspace.error) === DASHBOARD_GATE_UNAUTHORIZED) {
    return <DashboardSignedOut to={dashboardSignInPath(`${pathname}${search}`)} />
  }
  if (workspace.isError && errorData(workspace.error)?.messageKey === DASHBOARD_TWO_FACTOR_GATE_KEY) {
    return <DashboardTwoFactorGate onOpened={() => void workspace.refetch()} />
  }
  if (unreachable) return <SiteOffline onRetry={() => void workspace.refetch()} />
  if (arriving.waiting && workspace.data) {
    return <DashboardWorkspaceArriving current={workspace.data.name} onLeave={arriving.dismiss} />
  }
  if (workspace.data?.plan.id === DASHBOARD_UNPAID_PLAN.id) {
    return <DashboardPlanGate workspace={workspace.data} />
  }
  if (
    workspace.data?.named === false &&
    workspace.data.viewer.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
    workspace.data.viewer.role === DASHBOARD_MEMBER_ROLES.OWNER
  ) {
    return <DashboardWelcome workspace={workspace.data} />
  }

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <div className={DESIGN_SYSTEM_SHELL_CLASS}>
        <AppShell
          framed
          skipLabel={m['dashboard.frame.skipToContent']()}
          mobileLabel={m['dashboard.frame.workspace']()}
          sidebar={<DashboardSidebar activeId={entry.nav} onSearch={() => setSearching(true)} />}
          panel={
            reading && documented ? (
              <Suspense fallback={<DashboardPanelLoading />}>
                <DASHBOARD_API_PANEL
                  screen={documented}
                  subject={documented === entry.id ? entry.title() : place?.title()}
                  onClose={() => setPanel(null)}
                />
              </Suspense>
            ) : (
              <DashboardAsk
                session={session}
                context={place?.title()}
                page={dashboardAskPage(place?.title(), pathname)}
                suggestions={askSuggestions}
                attachable
                onClose={closeAsk}
              />
            )
          }
          panelOpen={panel !== null}
          onPanelOpenChange={(open) => {
            if (!open) setPanel(null)
          }}
          panelLabel={reading ? m['dashboard.frame.docs']() : m['dashboard.frame.askAnything']()}
          panelWide={reading}
          footer={
            <DashboardStatusBar
              ref={askButton}
              asking={asking}
              onAsk={() => toggle(DASHBOARD_PANELS.ASK)}
            />
          }
        >
          <ShellMobileBar menuLabel={m['dashboard.frame.openTheNavigation']()}>
            <ProductLogo className="h-5" />
          </ShellMobileBar>
          <ShellMain ref={main}>
            <ChartSurfaceContext value={CHART_SURFACES.PLAIN}>
              <ChartAccentContext value={DESIGN_SYSTEM_CHART_ACCENT}>
                <ShellCrumbsContext
                  value={
                    crumbs.length > 0 ? (
                      <Breadcrumbs ancestors aria-label={m['dashboard.frame.breadcrumb']()} items={crumbs} />
                    ) : null
                  }
                >
                  <ShellActionsContext
                    value={
                      documented ? (
                        <DashboardApiButton onClick={() => toggle(DASHBOARD_PANELS.DOCS)} />
                      ) : null
                    }
                  >
                    <Outlet />
                  </ShellActionsContext>
                </ShellCrumbsContext>
              </ChartAccentContext>
            </ChartSurfaceContext>
          </ShellMain>
        </AppShell>
        <CommandMenu
          open={searching}
          onOpenChange={setSearching}
          sections={commands}
          onSelect={(item) => {
            if (item.href) void navigate(item.href, { viewTransition: true })
          }}
          title={m['dashboard.frame.searchAndCommands']()}
          placeholder={m['dashboard.frame.searchOrRunA']()}
          emptyLabel={m['dashboard.frame.nothingMatchesThatSearch']()}
          hints={designSystemCommandHints}
        />
        <Dialog open={helping} onOpenChange={setHelping}>
          <DialogContent
            frameHeading={m['dashboard.frame.keyboardShortcuts']()}
            aria-describedby={undefined}
            className="sm:max-w-lg"
          >
            <ShortcutList sections={shortcuts} />
          </DialogContent>
        </Dialog>
      </div>
    </IconContext.Provider>
  )
}
