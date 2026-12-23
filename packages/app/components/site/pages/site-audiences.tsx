import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAudiencesContact } from '@/components/site/pages/site-audiences-contact'
import { SiteAudiencesLeave } from '@/components/site/pages/site-audiences-leave'
import { SiteAudiencesList } from '@/components/site/pages/site-audiences-list'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSteps } from '@/components/site/site-steps'
import { DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-people'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_AUDIENCES_CARDS,
  SITE_AUDIENCES_LEAVE_FACTS,
  SITE_AUDIENCES_LIMITS,
  SITE_AUDIENCES_QUESTIONS,
  SITE_AUDIENCES_RESOURCES,
  SITE_AUDIENCES_TABS,
  SITE_AUDIENCES_WAYS,
} from '@/constants/site-audiences'
import { Rows, SignOut, UserPlus } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteAudiences() {
  return (
    <SitePage tone={FEATURE_TONES.GREEN}>
      <SiteHero
        lead={m['site.audiences.heroLead']()}
        rest={m['site.audiences.heroRest']()}
        docs={docsPagePath('broadcasts')}
        aside={<SiteAudiencesContact />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_AUDIENCES_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Rows}
          label={m['site.audiences.listsLabel']()}
          lead={m['site.audiences.listsLead']()}
          rest={m['site.audiences.listsRest']()}
        />
        <SiteSteps
          steps={SITE_AUDIENCES_TABS}
          label={m['site.audiences.listsSteps']()}
          tallest={DASHBOARD_PEOPLE_TABS.CONTACTS}
          figures={{
            [DASHBOARD_PEOPLE_TABS.AUDIENCES]: (
              <SiteAudiencesList tab={DASHBOARD_PEOPLE_TABS.AUDIENCES} />
            ),
            [DASHBOARD_PEOPLE_TABS.CONTACTS]: (
              <SiteAudiencesList tab={DASHBOARD_PEOPLE_TABS.CONTACTS} />
            ),
            [DASHBOARD_PEOPLE_TABS.TOPICS]: <SiteAudiencesList tab={DASHBOARD_PEOPLE_TABS.TOPICS} />,
            [DASHBOARD_PEOPLE_TABS.PROPERTIES]: (
              <SiteAudiencesList tab={DASHBOARD_PEOPLE_TABS.PROPERTIES} />
            ),
          }}
        />
        <HomepageFactCards facts={SITE_AUDIENCES_CARDS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={UserPlus}
          label={m['site.audiences.addLabel']()}
          lead={m['site.audiences.addLead']()}
          rest={m['site.audiences.addRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.audiences.addFigureLead']()}
            rest={m['site.audiences.addFigureRest']()}
          >
            <SiteSamples method="contacts.create" />
          </SiteFigure>
          <HomepageFactList facts={SITE_AUDIENCES_WAYS} />
        </div>
      </HomepageSection>
      <SiteBand
        icon={SignOut}
        label={m['site.audiences.leaveLabel']()}
        lead={m['site.audiences.leaveLead']()}
        rest={m['site.audiences.leaveRest']()}
        facts={SITE_AUDIENCES_LEAVE_FACTS}
      >
        <SiteAudiencesLeave />
      </SiteBand>
      <SiteMethods resources={SITE_AUDIENCES_RESOURCES} />
      <HomepageQuestions
        lead={m['site.audiences.questionsLead']()}
        rest={m['site.audiences.questionsRest']()}
        items={SITE_AUDIENCES_QUESTIONS()}
      />
    </SitePage>
  )
}
