import { DNS_HELPER_NOTE_FACES, dnsHelperGuidePath } from '@/constants/site-tool-dns-record-helper'
import type { DnsRecordHelperPartProps } from '@/types/interfaces/site-tool-dns-record-helper'
import { dnsHelperAfter, dnsHelperEmpty, dnsHelperFields } from '@/lib/dns-helper-text'
import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { PROPERTY_LIST_VARIANTS } from '@repo/ui/constants/shell'
import { PropertyList } from '@repo/ui/components/property-list'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'
import { DocsText } from '@/components/docs/docs-text'
import { m } from '@repo/messages/paraglide/messages'
import { Signpost } from '@phosphor-icons/react'

export function DnsRecordHelperAnswer({ tool }: DnsRecordHelperPartProps) {
  const { answer, reading } = tool

  if (!answer) {
    const { title, line } = dnsHelperEmpty(reading)
    return (
      <div aria-live="polite" className="grid flex-1">
        <EmptySlot icon={Signpost} title={title()} description={line()} />
      </div>
    )
  }

  const findings = answer.notes.map((note) => {
    const { kind, title, line } = DNS_HELPER_NOTE_FACES[note]
    return {
      id: note,
      kind,
      title: title(answer.facts),
      line: <DocsText text={line(answer.facts)} />,
    }
  })
  const wrong = findings.filter(({ kind }) => kind === SITE_TOOL_FINDING_KINDS.BAD)
  const others = findings.filter(({ kind }) => kind !== SITE_TOOL_FINDING_KINDS.BAD)

  return (
    <div aria-live="polite" className="grid grid-cols-1 gap-6">
      {wrong.length > 0 ? <SiteToolFindings items={wrong} /> : null}
      <PropertyList
        variant={PROPERTY_LIST_VARIANTS.ROWS}
        items={dnsHelperFields(answer)}
        className={EDGE_SURFACE_CLASS}
      />
      {others.length > 0 ? <SiteToolFindings items={others} /> : null}
      <PropertyList
        variant={PROPERTY_LIST_VARIANTS.ROWS}
        items={dnsHelperAfter(answer)}
        className={EDGE_SURFACE_CLASS}
      />
      <MoreLink to={dnsHelperGuidePath(answer.provider)}>
        {m['site.tools.dnsRecordHelper.guide']({ provider: answer.provider.name })}
      </MoreLink>
    </div>
  )
}
