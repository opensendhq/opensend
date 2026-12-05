import {
  HOMEPAGE_FIGURE_TITLE_CLASS,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
} from '@/constants/homepage'
import { HOMEPAGE_AI_FACTS, HOMEPAGE_AI_PLACES } from '@/constants/homepage-ai'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageAiBuild } from '@/components/homepage/homepage-ai-build'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { MoreLink } from '@repo/ui/components/more-link'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_ASK_PATH } from '@/constants/site-ask'

export function HomepageAi() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.AI]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.AI}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <div className="bg-border grid gap-px lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <HomepageIntro
          section={HOMEPAGE_SECTION_IDS.AI}
          lead={m['homepage.ai.lead']()}
          rest={m['homepage.ai.rest']()}
          className="bg-background"
        >
          <MoreLink to={SITE_ASK_PATH} className="mt-7">
            {m['homepage.ai.more']()}
          </MoreLink>
        </HomepageIntro>
        <HomepageFactList facts={HOMEPAGE_AI_FACTS} />
      </div>
      <FigureStage>
        <div className="grid min-w-0 gap-5 p-4 pt-14 sm:p-10 sm:pt-14">
          <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
            <span className="text-foreground">{m['homepage.ai.figureLead']()}</span>{' '}
            {m['homepage.ai.figureRest']()}
          </h3>
          <HomepageAiBuild />
        </div>
      </FigureStage>
      <HomepageFactCards facts={HOMEPAGE_AI_PLACES} />
    </HomepageSection>
  )
}
