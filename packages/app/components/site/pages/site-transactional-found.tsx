import { SiteWindow } from '@/components/site/site-window'
import { SITE_OPERATIONS_FLUSH_TABLE_CLASS } from '@/constants/site-operations'
import {
  SITE_TRANSACTIONAL_FOUND_ADDRESS,
  SITE_TRANSACTIONAL_FOUND_COLUMNS,
  siteTransactionalFound,
} from '@/constants/site-transactional'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { FilterChip } from '@repo/ui/components/filter-chip'
import { useMemo } from 'react'

export function SiteTransactionalFound() {
  const columns = useMemo(() => SITE_TRANSACTIONAL_FOUND_COLUMNS(), [])

  return (
    <SiteWindow label={m['site.transactional.foundWindow']()}>
      <div className="flex min-h-12 items-center border-b px-4 py-2">
        <FilterChip
          icon={MagnifyingGlass}
          label={m['site.emailApi.statusTo']()}
          value={SITE_TRANSACTIONAL_FOUND_ADDRESS}
          removeLabel={m['site.transactional.foundClear']()}
          onRemove={() => undefined}
        />
      </div>
      <DataTable
        items={siteTransactionalFound()}
        columns={columns}
        itemKey={(row) => row.id}
        empty={{ title: m['site.transactional.foundWindow']() }}
        className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
