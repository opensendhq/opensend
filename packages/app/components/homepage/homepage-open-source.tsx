import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { HOMEPAGE_SECTION_IDS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import { HOMEPAGE_SHAPE_STEPS, HOMEPAGE_TRUST_FACTS } from '@/constants/homepage-open-source'
import { ArrowUpRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'

export function HomepageOpenSource() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.OPEN_SOURCE]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.OPEN_SOURCE}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.OPEN_SOURCE}
        lead={m['homepage.openSource.lead']()}
        rest={m['homepage.openSource.rest']()}
        className="bg-background"
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild variant="outline">
            <a
              href={PRODUCT_REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              {m['homepage.openSource.repository']()}
              <ArrowUpRight />
            </a>
          </Button>
          <MoreLink to={APP_PATHS.ABOUT}>{m['homepage.openSource.about']()}</MoreLink>
        </div>
      </HomepageIntro>
      <SiteStepCells steps={HOMEPAGE_SHAPE_STEPS} />
      <HomepageFacts facts={HOMEPAGE_TRUST_FACTS} />
    </HomepageSection>
  )
}
