import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { dmarcFindings } from '@/lib/dmarc-findings'
import { dmarcFileLine } from '@/lib/dmarc-rows'
import { dmarcDetails, dmarcTotals, dmarcWho } from '@/lib/dmarc-summary'
import type { SiteToolDmarcAnswerProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { FileMagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { PropertyList } from '@repo/ui/components/property-list'

export function DmarcReportViewerAnswer({ state }: SiteToolDmarcAnswerProps) {
  const { view, files, pasted } = state
  const failed = files.find(({ error }) => error) ?? (pasted?.error ? pasted : null)
  const details = view ? dmarcDetails(view) : []

  return (
    <div aria-live="polite" className="flex min-w-0 flex-1 flex-col gap-6">
      {view ? (
        <>
          <PropertyList items={dmarcWho(view)} columns={2} />
          <div className="border-t pt-5">
            <PropertyList items={dmarcTotals(view)} columns={2} />
          </div>
          <div className="border-t pt-5">
            <SiteToolFindings items={dmarcFindings(view)} />
          </div>
          {details.length > 0 ? (
            <div className="border-t pt-5">
              <PropertyList items={details} columns={2} />
            </div>
          ) : null}
        </>
      ) : (
        <EmptySlot
          icon={FileMagnifyingGlass}
          title={
            failed
              ? m['site.tools.dmarcReportViewer.failedTitle']()
              : m['site.tools.dmarcReportViewer.emptyTitle']()
          }
          description={
            failed ? dmarcFileLine(failed) : m['site.tools.dmarcReportViewer.emptyLine']()
          }
        />
      )}
    </div>
  )
}
