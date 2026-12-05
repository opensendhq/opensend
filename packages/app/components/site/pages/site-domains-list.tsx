import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_DOMAIN_COLUMNS, DASHBOARD_DOMAINS } from '@/constants/dashboard'
import { SITE_OPERATIONS_FLUSH_TABLE_CLASS } from '@/constants/site-operations'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function SiteDomainsList() {
  return (
    <SiteWindow label={m['site.domains.listWindow']()}>
      <DataTable
        items={DASHBOARD_DOMAINS}
        columns={DASHBOARD_DOMAIN_COLUMNS}
        itemKey={(row) => row.id}
        empty={{ title: m['homepage.console.domainsEmpty']() }}
        className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
