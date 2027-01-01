import type { EmlViewerResultsProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EmlViewerResult } from '@/components/site/tools/eml-viewer-result'
import { EML_SERVER_UNKNOWN } from '@/constants/eml-finding-texts'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'
import { ShieldCheck } from '@phosphor-icons/react'
import { emlResultGroups } from '@/lib/eml-viewer'

export function EmlViewerResults({ checks }: EmlViewerResultsProps) {
  const groups = emlResultGroups(checks)

  return (
    <section className="grid grid-cols-1 gap-4">
      <h3 className="text-foreground text-sm leading-5 font-medium">
        {m['site.tools.emlViewer.results.title']()}
      </h3>
      {groups.length === 0 ? (
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={ShieldCheck}
          title={m['site.tools.emlViewer.results.emptyTitle']()}
          description={m['site.tools.emlViewer.results.emptyLine']()}
        />
      ) : (
        <>
          {groups.map(({ id, server, rows }) => (
            <div key={id} className="rounded-surface min-w-0 border">
              <p className="text-muted-foreground border-b px-4 py-2.5 text-[13px] leading-5 [overflow-wrap:anywhere]">
                {m['site.tools.emlViewer.results.by']({ server: server || EML_SERVER_UNKNOWN() })}
              </p>
              <ul className="divide-y px-4">
                {rows.map((row) => (
                  <EmlViewerResult key={row.id} result={row.result} />
                ))}
              </ul>
            </div>
          ))}
          <p className="text-muted-foreground text-[13px] leading-5">
            {m['site.tools.emlViewer.results.note']()}
          </p>
        </>
      )}
    </section>
  )
}
