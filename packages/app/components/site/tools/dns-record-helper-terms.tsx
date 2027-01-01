import { DNS_HELPER_TERM_CLASS, dnsHelperTermsHead } from '@/constants/site-tool-dns-record-helper'
import type { DnsRecordHelperTermsProps } from '@/types/interfaces/site-tool-dns-record-helper'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { dnsHelperTermsRows } from '@/lib/dns-helper-text'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function DnsRecordHelperTerms({ spf }: DnsRecordHelperTermsProps) {
  const title = m['site.tools.dnsRecordHelper.termsTitle']()

  return (
    <section aria-label={title} className="bg-border grid gap-px border-t">
      <h2
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background text-foreground py-4 text-[15px] leading-6 font-medium',
        )}
      >
        {title}
      </h2>
      <div className="text-muted-foreground min-w-0">
        <ResponsiveTable
          flush
          label={title}
          head={dnsHelperTermsHead()}
          rows={dnsHelperTermsRows(spf)}
          cell={(value, column) =>
            column === 0 ? <code className={DNS_HELPER_TERM_CLASS}>{value}</code> : value
          }
        />
      </div>
    </section>
  )
}
