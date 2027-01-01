import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteIntro } from '@/components/site/site-intro'
import {
  SITE_TOOL_REFERENCE_CELL_CLASS,
  SITE_TOOL_REFERENCE_LEAD_CLASS,
} from '@/constants/site-tool-reference'
import type { SiteToolReferenceProps } from '@/types/interfaces/site-tool-reference'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function SiteToolReference({
  icon,
  label,
  lead,
  rest,
  source,
  table,
  head,
  rows,
  code = false,
}: SiteToolReferenceProps) {
  return (
    <HomepageSection className="bg-border grid gap-px">
      <SiteIntro icon={icon} label={label} lead={lead} rest={rest}>
        {source ? (
          <MoreLink to={source.to} external className="mt-8">
            {source.label}
          </MoreLink>
        ) : null}
      </SiteIntro>
      <div className="text-muted-foreground min-w-0">
        <ResponsiveTable
          flush
          label={table}
          head={head}
          rows={rows}
          cell={(value, column) =>
            code && column === 0 ? (
              <code className={SITE_TOOL_REFERENCE_CELL_CLASS}>{value}</code>
            ) : (
              <span
                className={column === 0 ? SITE_TOOL_REFERENCE_LEAD_CLASS : '[overflow-wrap:anywhere]'}
              >
                {value}
              </span>
            )
          }
        />
      </div>
    </HomepageSection>
  )
}
