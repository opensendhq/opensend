import {
  DESIGN_SYSTEM_COMMAND_HINTS,
  DESIGN_SYSTEM_COMMAND_HOTKEY,
  DESIGN_SYSTEM_GROUPS,
  DESIGN_SYSTEM_SHELL_CLASS,
  DESIGN_SYSTEM_TITLE,
} from '@/constants/design-system'
import {
  DESIGN_SYSTEM_CHART_ACCENT,
  DESIGN_SYSTEM_ICON_CONTEXT,
} from '@/constants/design-system-context'
import { DESIGN_SYSTEM_OVERVIEW_ID, DESIGN_SYSTEM_PAGES } from '@/constants/design-system-pages'
import { ChartSurfaceContext } from '@repo/ui/components/dither-kit/chart-surface-context'
import { DesignSystemSidebar } from '@/components/design-system/design-system-sidebar'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { ShellMobileBar } from '@repo/ui/components/shell/shell-mobile-bar'
import { DESIGN_SYSTEM_COMMANDS } from '@/constants/design-system-commands'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { ShellCrumbsContext } from '@repo/ui/lib/shell-crumbs-context'
import { ChartAccentContext } from '@repo/ui/lib/chart-accent-context'
import { CHART_SURFACES } from '@repo/ui/constants/chart-surface'
import { ShellMain } from '@repo/ui/components/shell/shell-main'
import { AppShell } from '@repo/ui/components/shell/app-shell'
import { ProductMark } from '@repo/ui/components/product-mark'
import { CommandMenu } from '@repo/ui/components/command-menu'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { KEY_HINTS_KEEP } from '@repo/ui/constants/generals'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import { Toaster } from '@repo/ui/components/toaster'
import { IconContext } from '@phosphor-icons/react'
import { useHotkeys } from 'react-hotkeys-hook'

export function DesignSystemLayout() {
  const designSystemCommandHints = useMemo(() => DESIGN_SYSTEM_COMMAND_HINTS(), [])
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)
  const { page } = useParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searching, setSearching] = useState(false)
  const main = useRef<HTMLElement>(null)

  useHotkeys(DESIGN_SYSTEM_COMMAND_HOTKEY, () => setSearching(true), {
    preventDefault: true,
    enableOnFormTags: true,
  })

  useEffect(() => {
    main.current?.scrollTo({ top: 0 })
  }, [pathname])

  const entry = DESIGN_SYSTEM_PAGES.find((candidate) => candidate.id === page)
  const group = DESIGN_SYSTEM_GROUPS.find((candidate) => candidate.id === entry?.group)
  const crumbs = [
    { id: DESIGN_SYSTEM_OVERVIEW_ID, label: DESIGN_SYSTEM_TITLE, href: DESIGN_SYSTEM_APP_PATHS.HOME },
    ...(group ? [{ id: `group-${group.id}`, label: group.title }] : []),
  ]

  return (
    <>
      <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
        <div className={DESIGN_SYSTEM_SHELL_CLASS}>
          <AppShell
            skipLabel="Skip to content"
            mobileLabel={DESIGN_SYSTEM_TITLE}
            sidebar={
              <DesignSystemSidebar
                activeId={page ?? DESIGN_SYSTEM_OVERVIEW_ID}
                onSearch={() => setSearching(true)}
              />
            }
          >
            <ShellMobileBar menuLabel="Open the navigation">
              <ProductMark className="h-5" />
              <span className="ml-2.5 truncate text-sm font-semibold">{DESIGN_SYSTEM_TITLE}</span>
            </ShellMobileBar>
            <ShellMain ref={main}>
              <ChartSurfaceContext value={CHART_SURFACES.PLAIN}>
                <ChartAccentContext value={DESIGN_SYSTEM_CHART_ACCENT}>
                  <ShellCrumbsContext
                    value={
                      entry ? (
                        <Breadcrumbs ancestors aria-label="Breadcrumb" items={crumbs} />
                      ) : null
                    }
                  >
                    <div className="contents" {...{ [KEY_HINTS_KEEP]: '' }}>
                      <Outlet />
                    </div>
                  </ShellCrumbsContext>
                </ChartAccentContext>
              </ChartSurfaceContext>
            </ShellMain>
          </AppShell>
          <CommandMenu
            open={searching}
            onOpenChange={setSearching}
            sections={DESIGN_SYSTEM_COMMANDS}
            onSelect={(item) => {
              if (item.href) void navigate(item.href, { viewTransition: true })
            }}
            title="Search the design system"
            placeholder="Find a page or a component"
            emptyLabel="Nothing matches that search"
            hints={designSystemCommandHints}
          />
        </div>
      </IconContext.Provider>
      <Toaster />
    </>
  )
}
