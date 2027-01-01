import {
  emlViewerSaveHead,
  emlViewerSaveRows,
  emlViewerSaveSources,
} from '@/constants/site-tool-eml-viewer-reference'
import { SITE_TOOL_REFERENCE_LEAD_CLASS } from '@/constants/site-tool-reference'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { MoreLink } from '@repo/ui/components/more-link'
import { SiteIntro } from '@/components/site/site-intro'
import { m } from '@repo/messages/paraglide/messages'
import { FileArrowDown } from '@phosphor-icons/react'

export function EmlViewerSave() {
  return (
    <HomepageSection className="bg-border grid grid-cols-1 gap-px">
      <SiteIntro
        icon={FileArrowDown}
        label={m['site.tools.emlViewer.saveTag']()}
        lead={m['site.tools.emlViewer.saveLead']()}
        rest={m['site.tools.emlViewer.saveRest']()}
      >
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
          {emlViewerSaveSources().map(({ to, label }) => (
            <MoreLink key={to} to={to} external>
              {label}
            </MoreLink>
          ))}
        </div>
      </SiteIntro>
      <div className="text-muted-foreground min-w-0">
        <ResponsiveTable
          flush
          label={m['site.tools.emlViewer.saveTable']()}
          head={emlViewerSaveHead()}
          rows={emlViewerSaveRows()}
          cell={(value, column) => (
            <span
              className={column === 0 ? SITE_TOOL_REFERENCE_LEAD_CLASS : '[overflow-wrap:anywhere]'}
            >
              {value}
            </span>
          )}
        />
      </div>
    </HomepageSection>
  )
}
