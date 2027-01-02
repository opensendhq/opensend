import {
  HOMEPAGE_CONSOLE_DESCRIPTIONS,
  HOMEPAGE_CONSOLE_SCREENS,
  HOMEPAGE_CONSOLE_TITLES,
  HOMEPAGE_CONSOLE_VIEWS,
  HOMEPAGE_DOMAIN_HISTORY,
  HOMEPAGE_EMAIL_COLUMNS,
  HOMEPAGE_EMAIL_ROWS,
  HOMEPAGE_RECORD_COLUMNS,
  HOMEPAGE_RECORD_ROWS,
} from '@/constants/homepage-console'
import {
  HOMEPAGE_AUTOMATION_COLUMNS,
  HOMEPAGE_TEMPLATE_ROWS,
  homepageAutomationRows,
} from '@/constants/homepage-console-lists'
import { HomepageConsoleMetrics } from '@/components/homepage/homepage-console-metrics'
import { DASHBOARD_SCREENS, DESIGN_SYSTEM_SHELL_DEMO_NAV } from '@/constants/dashboard'
import { DASHBOARD_TEMPLATE_COLUMNS } from '@/constants/dashboard-template-lists'
import { DASHBOARD_THREAD_COLUMNS, dashboardThreadsEmpty } from '@/constants/dashboard-thread-lists'
import { siteInboxesThreads } from '@/lib/site-inboxes'
import type { HomepageConsolePreviewProps } from '@/types/interfaces/homepage'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'
import { ShellSidebar } from '@repo/ui/components/shell/shell-sidebar'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { ShellNav } from '@repo/ui/components/shell/shell-nav'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { HOMEPAGE_CONSOLE_SWAP } from '@/constants/homepage'
import { FigureContext } from '@repo/ui/lib/figure-context'
import { Panel } from '@repo/ui/components/overview/panel'
import { DataTable } from '@repo/ui/components/data-table'
import { Timeline } from '@repo/ui/components/timeline'
import { m } from '@repo/messages/paraglide/messages'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'
import { useMemo } from 'react'

export function HomepageConsolePreview({ view, frameless = false }: HomepageConsolePreviewProps) {
  const designSystemShellDemoNav = useMemo(() => DESIGN_SYSTEM_SHELL_DEMO_NAV(), [])
  const screen = HOMEPAGE_CONSOLE_SCREENS[view]
  const title = HOMEPAGE_CONSOLE_TITLES[view] ?? DASHBOARD_PAGE_TITLES[screen]?.()

  return (
    <div
      role="img"
      aria-label={m['homepage.console.preview']()}
      className={cn(
        'bg-background overflow-hidden',
        frameless ? null : 'rounded-surface shadow-overlay border',
      )}
    >
      <div inert data-figure="" className={cn('flex select-none', frameless ? 'h-[520px]' : 'h-[620px]')}>
        <ShellSidebar
          className="max-lg:hidden"
          header={
            <div className="flex h-9 items-center px-2">
              <ProductLogo className="h-[22px]" />
            </div>
          }
        >
          <ShellNav
            aria-label={m['homepage.console.workspace']()}
            groups={designSystemShellDemoNav}
            activeId={screen}
          />
        </ShellSidebar>
        <Reveal
          key={view}
          when="load"
          distance={HOMEPAGE_CONSOLE_SWAP}
          duration={0.45}
          data-cascade-rows
          className="min-w-0 flex-1 overflow-hidden"
        >
          <FigureContext value>
            <ShellPage title={title} description={HOMEPAGE_CONSOLE_DESCRIPTIONS[view]()}>
              {view === HOMEPAGE_CONSOLE_VIEWS.METRICS ? <HomepageConsoleMetrics /> : null}
              {view === HOMEPAGE_CONSOLE_VIEWS.EMAILS ? (
                <DataTable
                  items={HOMEPAGE_EMAIL_ROWS}
                  columns={HOMEPAGE_EMAIL_COLUMNS()}
                  itemKey={(row) => row.id}
                  empty={{ title: m['homepage.console.emailsEmpty']() }}
                />
              ) : null}
              {view === HOMEPAGE_CONSOLE_VIEWS.INBOXES ? (
                <DataTable
                  items={siteInboxesThreads()}
                  columns={DASHBOARD_THREAD_COLUMNS()}
                  itemKey={(row) => row.id}
                  empty={dashboardThreadsEmpty(false, DASHBOARD_INBOX_FOLDERS.INBOX)}
                />
              ) : null}
              {view === HOMEPAGE_CONSOLE_VIEWS.TEMPLATES ? (
                <DataTable
                  items={HOMEPAGE_TEMPLATE_ROWS()}
                  columns={DASHBOARD_TEMPLATE_COLUMNS()}
                  itemKey={(row) => row.id}
                  empty={dashboardEmpty(DASHBOARD_SCREENS.TEMPLATES, false)}
                />
              ) : null}
              {view === HOMEPAGE_CONSOLE_VIEWS.AUTOMATIONS ? (
                <DataTable
                  items={homepageAutomationRows()}
                  columns={HOMEPAGE_AUTOMATION_COLUMNS()}
                  itemKey={(row) => row.id}
                  empty={dashboardEmpty(DASHBOARD_SCREENS.AUTOMATIONS, false)}
                />
              ) : null}
              {view === HOMEPAGE_CONSOLE_VIEWS.DOMAINS ? (
                <div className="grid gap-4">
                  <DataTable
                    items={HOMEPAGE_RECORD_ROWS}
                    columns={HOMEPAGE_RECORD_COLUMNS()}
                    itemKey={(row) => row.id}
                    empty={{ title: m['homepage.console.domainsEmpty']() }}
                  />
                  <Panel
                    title={m['homepage.console.historyTitle']()}
                    hint={m['homepage.console.historyHint']()}
                  >
                    <Timeline items={HOMEPAGE_DOMAIN_HISTORY()} />
                  </Panel>
                </div>
              ) : null}
            </ShellPage>
          </FigureContext>
        </Reveal>
      </div>
    </div>
  )
}
