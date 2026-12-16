import {
  SITE_HOSTING_CHOICE_GLANCE_CLASS,
  siteHostingChoiceGlanceHead,
  siteHostingChoiceGlanceRows,
} from '@/constants/site-hosting-choice'
import { m } from '@repo/messages/paraglide/messages'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function SiteHostingChoiceGlance() {
  return (
    <div className={SITE_HOSTING_CHOICE_GLANCE_CLASS}>
      <ResponsiveTable
        label={m['site.hostingChoice.glanceLabel']()}
        head={siteHostingChoiceGlanceHead()}
        rows={siteHostingChoiceGlanceRows()}
        stacked={false}
      />
    </div>
  )
}
