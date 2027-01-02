import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteGate } from '@/components/site/site-gate'
import { HOMEPAGE_SECTION_IDS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import {
  HOMEPAGE_DEVELOPER_FACTS,
  HOMEPAGE_HOOKS_PATH,
  HOMEPAGE_HOOKS_SLOT_CLASS,
} from '@/constants/homepage-developers'
import { HOMEPAGE_HOOKS_FIGURE, HOMEPAGE_SANDBOX_FIGURE } from '@/constants/homepage-figures'
import { HOMEPAGE_SANDBOX_PATH, HOMEPAGE_SANDBOX_SLOT_CLASS } from '@/constants/homepage-sandbox'
import { BookOpenText } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { Link } from 'react-router'

export function HomepageDevelopers() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.DEVELOPERS]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.DEVELOPERS}
      tone={mark.tone}
      className="bg-border grid grid-cols-1 gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.DEVELOPERS}
        lead={m['homepage.developers.lead']()}
        rest={m['homepage.developers.rest']()}
        className="bg-background"
      >
        <Button asChild variant="outline" className="mt-8">
          <Link to={APP_PATHS.DOCS} className="no-underline">
            <BookOpenText />
            {m['site.kit.readDocs']()}
          </Link>
        </Button>
      </HomepageIntro>
      <div className="bg-border grid grid-cols-1 gap-px lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <SiteFigure
          lead={m['homepage.developers.hooksLead']()}
          rest={m['homepage.developers.hooksRest']()}
        >
          <SiteGate className={HOMEPAGE_HOOKS_SLOT_CLASS}>
            <HOMEPAGE_HOOKS_FIGURE />
          </SiteGate>
          <MoreLink to={HOMEPAGE_HOOKS_PATH}>{m['homepage.developers.hooksLink']()}</MoreLink>
        </SiteFigure>
        <SiteFigure
          lead={m['homepage.developers.sandboxLead']()}
          rest={m['homepage.developers.sandboxRest']()}
        >
          <SiteGate className={HOMEPAGE_SANDBOX_SLOT_CLASS}>
            <HOMEPAGE_SANDBOX_FIGURE />
          </SiteGate>
          <MoreLink to={HOMEPAGE_SANDBOX_PATH}>{m['homepage.developers.sandboxLink']()}</MoreLink>
        </SiteFigure>
      </div>
      <HomepageFacts facts={HOMEPAGE_DEVELOPER_FACTS} />
    </HomepageSection>
  )
}
