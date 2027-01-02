import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  SITE_SUPPRESSIONS_COLUMNS,
  SITE_SUPPRESSIONS_TABLE_CLASS,
  siteSuppressionsRows,
} from '@/constants/site-suppressions'
import type { SiteSuppressionsListProps } from '@/types/interfaces/site-suppressions'
import { Prohibit } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function SiteSuppressionsList({ reasons }: SiteSuppressionsListProps) {
  const siteSuppressionsColumns = useMemo(() => SITE_SUPPRESSIONS_COLUMNS(), [])
  return (
    <SiteWindow
      label={m['site.suppressions.listWindow']()}
      title={
        <>
          <Prohibit aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SUPPRESSED]?.()}
          </span>
        </>
      }
    >
      <DataTable
        items={siteSuppressionsRows(reasons)}
        columns={siteSuppressionsColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.SUPPRESSED, false)}
        className={SITE_SUPPRESSIONS_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
