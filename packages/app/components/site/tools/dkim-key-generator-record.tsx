import { SiteToolCode } from '@/components/site/site-tool-code'
import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { SITE_TOOL_DKIM_TYPE_FACES } from '@/constants/site-tool-dkim-key-generator'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { dkimZoneLine } from '@/lib/dkim-key'
import { dkimFindings, dkimRecordRows } from '@/lib/dkim-key-text'
import type { SiteToolDkimStateProps } from '@/types/interfaces/site-tool-dkim-key-generator'
import { Key } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'
import { PropertyList } from '@repo/ui/components/property-list'
import { PROPERTY_LIST_VARIANTS } from '@repo/ui/constants/shell'
import { EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'

export function DkimKeyGeneratorRecord({ state }: SiteToolDkimStateProps) {
  const { made, changed } = state

  return (
    <>
      <p role="status" className="sr-only">
        {made ? (
          <span key={made.count}>
            {m['site.tools.dkimKeyGenerator.ready']({
              key: SITE_TOOL_DKIM_TYPE_FACES[made.key.type].label(),
            })}
          </span>
        ) : null}
      </p>
      {made ? (
        <div className="grid grid-cols-1 gap-6">
          <div className="grid grid-cols-1 gap-4">
            <PropertyList
              variant={PROPERTY_LIST_VARIANTS.ROWS}
              items={dkimRecordRows(made)}
              className={EDGE_SURFACE_CLASS}
            />
            <MoreLink external to={siteToolPath(SITE_TOOL_IDS.DNS_RECORD_HELPER)}>
              {m['site.tools.dkimKeyGenerator.record.helper']()}
            </MoreLink>
          </div>
          <div aria-live="polite">
            <SiteToolFindings items={dkimFindings(made, changed)} />
          </div>
          <SiteToolCode
            name={m['site.tools.dkimKeyGenerator.record.zoneFile']()}
            code={dkimZoneLine(made.names.full, made.key.value)}
          />
        </div>
      ) : (
        <div className="grid flex-1">
          <EmptySlot
            icon={Key}
            title={m['site.tools.dkimKeyGenerator.emptyTitle']()}
            description={m['site.tools.dkimKeyGenerator.emptyLine']()}
          />
        </div>
      )}
    </>
  )
}
