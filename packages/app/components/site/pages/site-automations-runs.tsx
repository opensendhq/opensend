import { SiteWindow } from '@/components/site/site-window'
import {
  DASHBOARD_EDITOR_RUN_EMPTY,
  DASHBOARD_EDITOR_TAB_ITEMS,
  DASHBOARD_EDITOR_TABS,
} from '@/constants/dashboard-automation-editor'
import {
  SITE_AUTOMATIONS_RUN_COLUMNS,
  SITE_AUTOMATIONS_RUN_ROWS,
  SITE_AUTOMATIONS_TABLE_CLASS,
} from '@/constants/site-automations'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function SiteAutomationsRuns() {
  const tab = DASHBOARD_EDITOR_TAB_ITEMS.find((item) => item.value === DASHBOARD_EDITOR_TABS.RUNS)
  const Mark = tab?.icon

  return (
    <SiteWindow
      label={m['site.automations.runsWindow']()}
      title={
        <>
          {Mark ? (
            <span aria-hidden className="text-muted-foreground flex shrink-0">
              <Mark className="size-4" />
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">
            {typeof tab?.label === 'function' ? tab.label() : tab?.label}
          </span>
        </>
      }
    >
      <DataTable
        items={SITE_AUTOMATIONS_RUN_ROWS}
        columns={SITE_AUTOMATIONS_RUN_COLUMNS}
        itemKey={(row) => row.id}
        empty={DASHBOARD_EDITOR_RUN_EMPTY}
        className={SITE_AUTOMATIONS_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
