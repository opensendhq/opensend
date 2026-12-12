import { SiteWindow } from '@/components/site/site-window'
import {
  SITE_LOGS_COMPACT_COLUMNS,
  SITE_LOGS_FILTER_CHIPS,
  siteLogsFiltered,
} from '@/constants/site-logs'
import { SITE_OPERATIONS_FLUSH_TABLE_CLASS } from '@/constants/site-operations'
import type { SiteLogsFilteredProps } from '@/types/interfaces/site-logs'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { useMemo } from 'react'

export function SiteLogsFiltered({ filter }: SiteLogsFilteredProps) {
  const siteLogsCompactColumns = useMemo(() => SITE_LOGS_COMPACT_COLUMNS(), [])
  const chip = SITE_LOGS_FILTER_CHIPS[filter]

  return (
    <SiteWindow label={m['site.logs.filterWindow']()}>
      <div className="flex min-h-12 items-center border-b px-4 py-2">
        <FilterChip
          icon={chip.icon}
          label={chip.label()}
          value={chip.value()}
          removeLabel={m['site.logs.filterClear']()}
          onRemove={() => undefined}
        />
      </div>
      <DataTable
        items={siteLogsFiltered(filter)}
        columns={siteLogsCompactColumns}
        itemKey={(row) => row.id}
        empty={{ title: m['site.logs.listEmpty']() }}
        className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
