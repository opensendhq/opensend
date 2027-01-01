import { DocsText } from '@/components/docs/docs-text'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteIntro } from '@/components/site/site-intro'
import { BOUNCE_CODES, BOUNCE_RECEIVER_NAMES } from '@/constants/bounce-codes'
import { DOCS_BOUNCE_HUB } from '@/constants/docs-bounce-heads'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_TOOL_REFERENCE_CELL_CLASS } from '@/constants/site-tool-reference'
import { bounceCodeLine, bounceCodeName, bounceCodesByNumber } from '@/lib/bounce-codes'
import { ListNumbers } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function BounceDecoderReference() {
  const codes = bounceCodesByNumber()
  const firstFinal = codes.findIndex(({ lasting }) => lasting)

  return (
    <HomepageSection className="bg-border grid grid-cols-1 gap-px">
      <SiteIntro
        icon={ListNumbers}
        label={m['site.tools.bounceDecoder.referenceLabel']()}
        lead={m['site.tools.bounceDecoder.referenceLead']({ count: BOUNCE_CODES.length })}
        rest={m['site.tools.bounceDecoder.referenceRest']()}
      >
        <MoreLink to={docsPagePath(DOCS_BOUNCE_HUB.slug)} className="mt-8">
          {m['site.tools.bounceDecoder.referenceHub']()}
        </MoreLink>
      </SiteIntro>
      <div className="text-muted-foreground min-w-0 [overflow-wrap:anywhere]">
        <ResponsiveTable
          flush
          stacked={false}
          label={m['site.tools.bounceDecoder.referenceTable']()}
          head={[
            m['site.tools.bounceDecoder.referenceCode'](),
            m['site.tools.bounceDecoder.referenceService'](),
            m['site.tools.bounceDecoder.referenceMeaning'](),
          ]}
          groups={[
            { start: 0, label: m['site.tools.bounceDecoder.referenceWait']() },
            { start: firstFinal, label: m['site.tools.bounceDecoder.referenceFinal']() },
          ]}
          rows={codes.map((code) => [
            bounceCodeName(code),
            BOUNCE_RECEIVER_NAMES[code.receiver],
            bounceCodeLine(code),
          ])}
          cell={(value, column) =>
            column === 0 ? (
              <code className={SITE_TOOL_REFERENCE_CELL_CLASS}>{value}</code>
            ) : (
              <DocsText text={value} />
            )
          }
        />
      </div>
    </HomepageSection>
  )
}
