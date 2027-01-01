import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteIntro } from '@/components/site/site-intro'
import { HtmlEmailCheckerSupport } from '@/components/site/tools/html-email-checker-support'
import { HtmlEmailCheckerTested } from '@/components/site/tools/html-email-checker-tested'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  EMAIL_CLIENT_ORDER,
  EMAIL_FEATURES,
  EMAIL_TESTS_DAY,
  EMAIL_TESTS_URL,
  GMAIL_CSS_DAY,
  GMAIL_CSS_URL,
} from '@/constants/html-email-support'
import { HTML_CHECKER_CODE_CLASS } from '@/constants/site-tool-html-email-checker'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { htmlCheckerAppsHead } from '@/lib/html-checker'
import { Devices } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { cn } from '@repo/ui/lib/utils'

export function HtmlEmailCheckerReference() {
  const cellOf = (value: string, column: number, row: number) => {
    const feature = EMAIL_FEATURES[row]
    const client = EMAIL_CLIENT_ORDER[column - 1]
    if (!feature) return value
    if (client) return <HtmlEmailCheckerSupport support={feature.support[client]} />
    return column === 0 ? (
      <code className={HTML_CHECKER_CODE_CLASS}>{value}</code>
    ) : (
      <HtmlEmailCheckerTested id={feature.id} day={feature.tested} />
    )
  }

  return (
    <HomepageSection className="bg-border grid grid-cols-1 gap-px">
      <SiteIntro
        icon={Devices}
        label={m['site.tools.htmlEmailChecker.referenceLabel']()}
        lead={m['site.tools.htmlEmailChecker.referenceLead']({ count: EMAIL_FEATURES.length })}
        rest={m['site.tools.htmlEmailChecker.referenceRest']()}
      >
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
          <MoreLink to={EMAIL_TESTS_URL} external>
            {m['site.tools.htmlEmailChecker.referenceSource']()}
          </MoreLink>
          <MoreLink to={GMAIL_CSS_URL} external>
            {m['site.tools.htmlEmailChecker.referenceGoogle']()}
          </MoreLink>
        </div>
      </SiteIntro>
      <div className="text-muted-foreground min-w-0">
        <ResponsiveTable
          flush
          wide
          label={m['site.tools.htmlEmailChecker.referenceTable']()}
          head={[
            ...htmlCheckerAppsHead(m['site.tools.htmlEmailChecker.referenceFeature']()),
            m['site.tools.htmlEmailChecker.apps.tested'](),
          ]}
          rows={EMAIL_FEATURES.map(({ name, support, tested }) => [
            name,
            ...EMAIL_CLIENT_ORDER.map((client) => support[client]),
            tested,
          ])}
          cell={cellOf}
        />
      </div>
      <p
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background text-muted-foreground py-5 text-[13px] leading-5',
        )}
      >
        {m['site.tools.htmlEmailChecker.referenceNote']({
          day: dashboardLongDay(EMAIL_TESTS_DAY),
          google: dashboardLongDay(GMAIL_CSS_DAY),
        })}
      </p>
    </HomepageSection>
  )
}
