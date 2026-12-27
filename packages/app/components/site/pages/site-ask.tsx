import { HomepageAskPreview } from '@/components/homepage/homepage-ask-preview'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAskProposal } from '@/components/site/pages/site-ask-proposal'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSteps } from '@/components/site/site-steps'
import { docsPagePath } from '@/constants/docs-nav'
import {
  SITE_ASK_GUARDS,
  SITE_ASK_HOST_FACTS,
  SITE_ASK_LIMITS,
  SITE_ASK_STEP_IDS,
  SITE_ASK_STEPS,
  siteAskHostRest,
  siteAskQuestions,
} from '@/constants/site-ask'
import { DOCS_SAMPLE_ASK_SEND } from '@/constants/docs-samples/ask.generated'
import { ArrowsClockwise, HardDrives, ShieldCheck } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteAsk() {
  return (
    <SitePage tone={FEATURE_TONES.VIOLET}>
      <SiteHero
        lead={m['site.ask.heroLead']()}
        rest={m['site.ask.heroRest']()}
        docs={docsPagePath('mcp')}
        aside={<HomepageAskPreview />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_ASK_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsClockwise}
          label={m['site.ask.turnLabel']()}
          lead={m['site.ask.turnLead']()}
          rest={m['site.ask.turnRest']()}
        />
        <SiteSteps
          steps={SITE_ASK_STEPS}
          label={m['site.ask.turnSteps']()}
          figures={{
            [SITE_ASK_STEP_IDS.READ]: <SiteSamples sample={DOCS_SAMPLE_ASK_SEND} />,
            [SITE_ASK_STEP_IDS.PROPOSE]: <SiteAskProposal key={SITE_ASK_STEP_IDS.PROPOSE} />,
            [SITE_ASK_STEP_IDS.CONFIRM]: (
              <SiteAskProposal key={SITE_ASK_STEP_IDS.CONFIRM} confirmed />
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={ShieldCheck}
          label={m['site.ask.guardLabel']()}
          lead={m['site.ask.guardLead']()}
          rest={m['site.ask.guardRest']()}
        />
        <HomepageFactList facts={SITE_ASK_GUARDS} />
      </HomepageSection>
      <SiteMethods resources={['ask']} />
      <HomepageSection tone={FEATURE_TONES.NEUTRAL} className="bg-border grid gap-px">
        <SiteIntro
          icon={HardDrives}
          label={m['site.ask.hostLabel']()}
          lead={m['site.ask.hostLead']()}
          rest={siteAskHostRest()}
        />
        <HomepageFactCards facts={SITE_ASK_HOST_FACTS} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.ask.questionsLead']()}
        rest={m['site.ask.questionsRest']()}
        items={siteAskQuestions()}
      />
    </SitePage>
  )
}
