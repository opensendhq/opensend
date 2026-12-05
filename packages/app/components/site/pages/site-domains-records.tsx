import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_CONSOLE_DOMAIN, HOMEPAGE_RECORD_COLUMNS } from '@/constants/homepage-console'
import { SITE_DOMAINS_PUBLISHED } from '@/constants/site-domains'
import { SITE_OPERATIONS_FLUSH_TABLE_CLASS } from '@/constants/site-operations'
import { ListChecks } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function SiteDomainsRecords() {
  return (
    <SiteWindow
      label={m['site.domains.publishedWindow']()}
      title={
        <>
          <ListChecks aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['site.domains.recordsTitle']()}</span>
          <span className="text-muted-foreground truncate font-mono text-xs font-normal">
            {HOMEPAGE_CONSOLE_DOMAIN}
          </span>
        </>
      }
    >
      <DataTable
        items={SITE_DOMAINS_PUBLISHED()}
        columns={HOMEPAGE_RECORD_COLUMNS()}
        itemKey={(row) => row.id}
        empty={{ title: m['homepage.console.domainsEmpty']() }}
        className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
      />
    </SiteWindow>
  )
}
