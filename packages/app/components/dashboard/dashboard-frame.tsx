import {
  DASHBOARD_ASK_PANEL,
  DASHBOARD_OFFLINE,
  DASHBOARD_PLAN_GATE,
  DASHBOARD_TWO_FACTOR_GATE,
  DASHBOARD_WARM_LOADS,
  DASHBOARD_WELCOME,
  DASHBOARD_WORKSPACE_ARRIVING,
} from '@/constants/dashboard-late'
import {
  DASHBOARD_DOCS_KEY,
  DASHBOARD_GO_KEY,
  DASHBOARD_GO_KEYS,
  DASHBOARD_SHORTCUTS,
  DASHBOARD_SHORTCUTS_KEY,
} from '@/constants/dashboard-commands'
import {
  DESIGN_SYSTEM_COMMAND_HINTS,
  DESIGN_SYSTEM_COMMAND_HOTKEY,
  DESIGN_SYSTEM_SHELL_CLASS,
} from '@/constants/design-system'
import {
  DASHBOARD_DEFAULT_SCREEN,
  DASHBOARD_PANELS,
  DASHBOARD_SCREEN_PATHS,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import {
  DESIGN_SYSTEM_CHART_ACCENT,
  DESIGN_SYSTEM_ICON_CONTEXT,
} from '@/constants/design-system-context'
import {
  DASHBOARD_TWO_FACTOR_GATE_KEY,
  DASHBOARD_GATE_UNAUTHORIZED,
  DASHBOARD_HOME_PATH,
} from '@/constants/dashboard-gate'
import { DASHBOARD_ACTOR_KINDS, DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { DashboardHydrateFallback } from '@/components/dashboard/dashboard-hydrate-fallback'
import { ChartSurfaceContext } from '@repo/ui/components/dither-kit/chart-surface-context'
import { useDashboardArrivingWorkspace } from '@/hooks/use-dashboard-arriving-workspace'
import { DashboardPanelLoading } from '@/components/dashboard/dashboard-panel-loading'
import { DASHBOARD_API_PANEL_SELECTOR } from '@/constants/dashboard-api-sections'
import { DashboardStatusBar } from '@/components/dashboard/dashboard-status-bar'
import { DashboardSignedOut } from '@/components/dashboard/dashboard-signed-out'
import { DashboardApiButton } from '@/components/dashboard/dashboard-api-button'
import { DashboardLatePage } from '@/components/dashboard/dashboard-late-page'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import { useDashboardServerSettling } from '@/hooks/use-dashboard-server-settling'
import { useDashboardSettingsPage } from '@/hooks/use-dashboard-settings-page'
import { useDashboardSettingsTabs } from '@/hooks/use-dashboard-settings-tabs'
import { useDashboardHeldText } from '@/hooks/use-dashboard-held-text'
import { dashboardWorkspaceGroups } from '@/constants/dashboard-settings-tabs'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { THEME_SWITCH_WIPE_DELAY_MS } from '@repo/ui/constants/theme-switch'
import { ShellMobileBar } from '@repo/ui/components/shell/shell-mobile-bar'
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar'
import { useStoredAnimations } from '@repo/ui/hooks/use-stored-animations'
import { Outlet, matchPath, useLocation, useNavigate } from 'react-router'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { useThemeTransition } from '@repo/ui/hooks/use-theme-transition'
import { ShellActionsContext } from '@repo/ui/lib/shell-actions-context'
import { DESIGN_SYSTEM_ASK_HOTKEY } from '@/constants/design-system-ask'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { ShellCrumbsContext } from '@repo/ui/lib/shell-crumbs-context'
import { ChartAccentContext } from '@repo/ui/lib/chart-accent-context'
import { DASHBOARD_ASK_SUGGESTIONS } from '@/constants/dashboard-live'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { DASHBOARD_API_PANEL } from '@/constants/dashboard-api-panel'
import { DASHBOARD_SCREEN_LIST } from '@/constants/dashboard-screens'
import { errorCode, errorData } from '@repo/client/lib/query-errors'
import { SiteStatePlain } from '@/components/site/site-state-plain'
import { Dialog, DialogContent } from '@repo/ui/components/dialog'
import { CHART_SURFACES } from '@repo/ui/constants/chart-surface'
import { dashboardApiScreenOf } from '@/lib/dashboard-api-screen'
import { ShellMain } from '@repo/ui/components/shell/shell-main'
import { ShortcutList } from '@repo/ui/components/shortcut-list'
import { useKeySequence } from '@repo/ui/hooks/use-key-sequence'
import { useCurrentPage } from '@repo/ui/hooks/use-current-page'
import { dashboardCommands } from '@/lib/design-system-commands'
import { AppShell } from '@repo/ui/components/shell/app-shell'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { CommandMenu } from '@repo/ui/components/command-menu'
import { useWarmChunks } from '@repo/ui/hooks/use-warm-chunks'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import type { DashboardPanel } from '@/types/types/dashboard'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { dashboardAskPage } from '@/constants/dashboard-ask'
import { useDashboardAsk } from '@/hooks/use-dashboard-ask'
import { useKeyHints } from '@repo/ui/hooks/use-key-hints'
import { useRetained } from '@repo/ui/hooks/use-retained'
import { overlayIsOpen } from '@repo/ui/lib/action-button'
import { dashboardTrailOf } from '@/lib/dashboard-screens'
import { m } from '@repo/messages/paraglide/messages'
import { IconContext } from '@phosphor-icons/react'
import { useHotkeys } from 'react-hotkeys-hook'

export function DashboardFrame() {
  const designSystemCommandHints = useMemo(() => DESIGN_SYSTEM_COMMAND_HINTS(), [])
  const shortcuts = useMemo(() => DASHBOARD_SHORTCUTS(), [])
  const askSuggestions = useMemo(() => DASHBOARD_ASK_SUGGESTIONS(), [])
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)
  useWarmChunks(DASHBOARD_WARM_LOADS)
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
  const session = useDashboardAsk(asking)
  const workspace = useDashboardWorkspace()
  const settling = useDashboardServerSettling()
  const arriving = useDashboardArrivingWorkspace()
  const writing = useDashboardHeldText()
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

  const entry =
    DASHBOARD_SCREEN_LIST.find((candidate) =>
      matchPath({ path: DASHBOARD_SCREEN_PATHS[candidate.id], end: true }, pathname),
    ) ?? DASHBOARD_SCREEN_LIST.find((candidate) => candidate.id === DASHBOARD_DEFAULT_SCREEN)
  const inSettings = entry?.nav === DASHBOARD_SCREENS.SETTINGS
  const before = useRetained(inSettings ? null : `${pathname}${search}`)
  const settings = useDashboardSettingsPage()
  const settingsPage = inSettings ? settings.entry?.id : null

  useEffect(() => {
    main.current?.scrollTo({ top: 0 })
  }, [pathname, settingsPage])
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
  const gates = !writing || !workspace.data

  if ((workspace.isPending || settling) && !unreachable) return <DashboardHydrateFallback />
  if (gates && workspace.isError && errorCode(workspace.error) === DASHBOARD_GATE_UNAUTHORIZED) {
    return <DashboardSignedOut to={dashboardSignInPath(`${pathname}${search}`)} />
  }
  if (
    gates &&
    workspace.isError &&
    errorData(workspace.error)?.messageKey === DASHBOARD_TWO_FACTOR_GATE_KEY
  ) {
    return (
      <DashboardLatePage>
        <DASHBOARD_TWO_FACTOR_GATE onOpened={() => void workspace.refetch()} />
      </DashboardLatePage>
    )
  }
  if (unreachable) {
    return (
      <Suspense
        fallback={
          <SiteStatePlain
            lead={m['site.state.offlineLead']()}
            rest={m['site.state.offlineRest']()}
          />
        }
      >
        <DASHBOARD_OFFLINE onRetry={() => void workspace.refetch()} />
      </Suspense>
    )
  }
  if (gates && arriving.waiting && workspace.data) {
    return (
      <DashboardLatePage>
        <DASHBOARD_WORKSPACE_ARRIVING current={workspace.data.name} onLeave={arriving.dismiss} />
      </DashboardLatePage>
    )
  }
  if (gates && workspace.data?.plan.id === DASHBOARD_UNPAID_PLAN.id) {
    return (
      <DashboardLatePage>
        <DASHBOARD_PLAN_GATE workspace={workspace.data} />
      </DashboardLatePage>
    )
  }
  if (
    gates &&
    workspace.data?.named === false &&
    workspace.data.viewer.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
    workspace.data.viewer.role === DASHBOARD_MEMBER_ROLES.OWNER
  ) {
    return (
      <DashboardLatePage>
        <DASHBOARD_WELCOME workspace={workspace.data} />
      </DashboardLatePage>
    )
  }

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <div className={DESIGN_SYSTEM_SHELL_CLASS}>
        <AppShell
          skipLabel={m['dashboard.frame.skipToContent']()}
          mobileLabel={m['dashboard.frame.workspace']()}
          sidebar={
            <DashboardSidebar
              activeId={entry.nav}
              back={before ?? DASHBOARD_HOME_PATH}
              onSearch={() => setSearching(true)}
            />
          }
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
              <Suspense fallback={<DashboardPanelLoading />}>
                <DASHBOARD_ASK_PANEL
                  session={session}
                  context={place?.title()}
                  page={dashboardAskPage(place?.title(), pathname)}
                  suggestions={askSuggestions}
                  attachable
                  onClose={closeAsk}
                />
              </Suspense>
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
                      <Breadcrumbs
                        ancestors
                        aria-label={m['dashboard.frame.breadcrumb']()}
                        items={crumbs}
                      />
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
