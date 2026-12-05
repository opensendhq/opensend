import { SiteWindow } from '@/components/site/site-window'
import { SITE_API_KEYS_LIST_COLUMNS, SITE_API_KEYS_ROWS } from '@/constants/site-api-keys'
import { SITE_OPERATIONS_FLUSH_TABLE_CLASS } from '@/constants/site-operations'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function SiteApiKeysList() {
  return (
    <SiteWindow label={m['site.apiKeys.listWindow']()}>
      <DataTable
        items={SITE_API_KEYS_ROWS()}
        columns={SITE_API_KEYS_LIST_COLUMNS}
        itemKey={(row) => row.id}
        empty={{ title: m['site.apiKeys.listWindow']() }}
        className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
