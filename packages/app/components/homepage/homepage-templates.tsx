import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteGate } from '@/components/site/site-gate'
import { HOMEPAGE_SECTION_IDS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import { HOMEPAGE_TEMPLATES_FIGURE } from '@/constants/homepage-figures'
import {
  HOMEPAGE_TEMPLATE_FACTS,
  HOMEPAGE_TEMPLATES_PATH,
  HOMEPAGE_TEMPLATES_SLOT_CLASS,
} from '@/constants/homepage-templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { MoreLink } from '@repo/ui/components/more-link'

export function HomepageTemplates() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.TEMPLATES]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.TEMPLATES}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.TEMPLATES}
        lead={m['homepage.templates.lead']()}
        rest={m['homepage.templates.rest']()}
        className="bg-background"
      >
        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
          <MoreLink to={HOMEPAGE_TEMPLATES_PATH}>{m['homepage.templates.more']()}</MoreLink>
          <MoreLink to={APP_PATHS.TEMPLATES}>{m['homepage.templates.galleryAll']()}</MoreLink>
        </div>
      </HomepageIntro>
      <div className="bg-border grid gap-px lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <FigureStage>
          <div className="grid min-w-0 p-4 pt-14 sm:p-8 sm:pt-14">
            <SiteGate prerendered className={HOMEPAGE_TEMPLATES_SLOT_CLASS}>
              <HOMEPAGE_TEMPLATES_FIGURE />
            </SiteGate>
          </div>
        </FigureStage>
        <HomepageFactList facts={HOMEPAGE_TEMPLATE_FACTS} />
      </div>
    </HomepageSection>
  )
}
