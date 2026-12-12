import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  SITE_BROADCASTS_COLUMNS,
  SITE_BROADCASTS_ROWS,
  SITE_BROADCASTS_TABLE_CLASS,
} from '@/constants/site-broadcasts'
import { Megaphone } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function SiteBroadcastsList() {
  const siteBroadcastsColumns = useMemo(() => SITE_BROADCASTS_COLUMNS(), [])
  return (
    <SiteWindow
      label={m['site.broadcasts.listWindow']()}
      title={
        <>
          <Megaphone aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.BROADCASTS]?.()}
          </span>
        </>
      }
    >
      <DataTable
        items={SITE_BROADCASTS_ROWS()}
        columns={siteBroadcastsColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.BROADCASTS, false)}
        className={SITE_BROADCASTS_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
