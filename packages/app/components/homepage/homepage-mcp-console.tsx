import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_LIVE_STATUS } from '@/constants/homepage'
import { HOMEPAGE_MCP_BODY_CLASS, HOMEPAGE_MCP_TABLE_CLASS } from '@/constants/homepage-agents'
import {
  HOMEPAGE_CONSOLE_DOMAIN,
  HOMEPAGE_CONSOLE_TABS,
  HOMEPAGE_CONSOLE_VIEWS,
  HOMEPAGE_EMAIL_COLUMNS,
  HOMEPAGE_RECORD_COLUMNS,
} from '@/constants/homepage-console'
import { homepageMcpView } from '@/lib/homepage-mcp'
import type { HomepageMcpConsoleProps } from '@/types/interfaces/homepage-agents'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { StatusDot } from '@repo/ui/components/status-dot'

export function HomepageMcpConsole({ script, step }: HomepageMcpConsoleProps) {
  const view = homepageMcpView(script, step)
  const page = view.records ? HOMEPAGE_CONSOLE_VIEWS.DOMAINS : HOMEPAGE_CONSOLE_VIEWS.EMAILS
  const tab = HOMEPAGE_CONSOLE_TABS().find((item) => item.value === page)
  const Mark = tab?.icon

  return (
    <SiteWindow
      label={m['homepage.agents.consoleLabel']()}
      title={
        <>
          {Mark ? (
            <span aria-hidden className="text-muted-foreground flex shrink-0">
              <Mark className="size-4" />
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">
            {view.records ? HOMEPAGE_CONSOLE_DOMAIN : tab?.label}
          </span>
          <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs font-normal">
            <StatusDot status={HOMEPAGE_LIVE_STATUS} />
            {m['homepage.hero.live']()}
          </span>
        </>
      }
    >
      <div className={HOMEPAGE_MCP_BODY_CLASS}>
        {view.records ? (
          <DataTable
            items={view.records}
            columns={HOMEPAGE_RECORD_COLUMNS()}
            itemKey={(row) => row.id}
            empty={{ title: m['homepage.console.domainsEmpty']() }}
            className={HOMEPAGE_MCP_TABLE_CLASS}
          />
        ) : (
          <DataTable
            items={view.emails ?? []}
            columns={HOMEPAGE_EMAIL_COLUMNS()}
            itemKey={(row) => row.id}
            empty={{ title: m['homepage.console.emailsEmpty']() }}
            className={HOMEPAGE_MCP_TABLE_CLASS}
          />
        )}
      </div>
    </SiteWindow>
  )
}
