import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteGate } from '@/components/site/site-gate'
import { HOMEPAGE_SECTION_IDS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import {
  HOMEPAGE_INBOX_DRAFT_FIGURE,
  HOMEPAGE_INBOX_THREADS_FIGURE,
} from '@/constants/homepage-figures'
import {
  HOMEPAGE_INBOX_FACTS,
  HOMEPAGE_INBOXES_PATH,
  HOMEPAGE_INBOXES_SLOT_CLASS,
} from '@/constants/homepage-inboxes'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { docsPagePath } from '@repo/api/constants/docs-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'

export function HomepageInboxes() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.INBOXES]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.INBOXES}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.INBOXES}
        lead={m['homepage.inboxes.lead']()}
        rest={m['homepage.inboxes.rest']()}
        className="bg-background"
      >
        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
          <MoreLink to={HOMEPAGE_INBOXES_PATH}>{m['homepage.inboxes.more']()}</MoreLink>
          <MoreLink to={docsPagePath(DOCS_HEADS.INBOXES.slug)}>
            {m['homepage.inboxes.docs']()}
          </MoreLink>
        </div>
      </HomepageIntro>
      <div className="bg-border grid gap-px lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <SiteFigure
          lead={m['homepage.inboxes.threadsLead']()}
          rest={m['homepage.inboxes.threadsRest']()}
        >
          <SiteGate className={HOMEPAGE_INBOXES_SLOT_CLASS}>
            <HOMEPAGE_INBOX_THREADS_FIGURE />
          </SiteGate>
        </SiteFigure>
        <SiteFigure
          lead={m['homepage.inboxes.draftLead']()}
          rest={m['homepage.inboxes.draftRest']()}
        >
          <SiteGate className={HOMEPAGE_INBOXES_SLOT_CLASS}>
            <HOMEPAGE_INBOX_DRAFT_FIGURE />
          </SiteGate>
        </SiteFigure>
      </div>
      <HomepageFactCards facts={HOMEPAGE_INBOX_FACTS} />
    </HomepageSection>
  )
}
