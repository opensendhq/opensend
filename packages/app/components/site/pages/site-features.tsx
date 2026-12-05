import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteFeaturesAgents } from '@/components/site/pages/site-features-agents'
import { SiteFeaturesFaces } from '@/components/site/pages/site-features-faces'
import { SiteFeaturesGroup } from '@/components/site/pages/site-features-group'
import { SiteFeaturesSurfaces } from '@/components/site/pages/site-features-surfaces'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_CLASS } from '@/constants/site'
import {
  SITE_FEATURES_AI_MENU,
  SITE_FEATURES_FACTS,
  SITE_FEATURES_GROUPS,
  SITE_FEATURES_QUESTIONS,
  SITE_FEATURES_RULE_FACTS,
  SITE_FEATURES_SURFACE_ROWS,
  siteFeaturesMenu,
  siteFeaturesMethodCount,
} from '@/constants/site-features'
import { homepageCount } from '@/lib/homepage-pricing'
import { MapTrifold, Robot, Stack } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteFeatures() {
  const agents = siteFeaturesMenu(SITE_FEATURES_AI_MENU)

  return (
    <SitePage tone={FEATURE_TONES.BLUE} related={false}>
      <SiteHero
        lead={m['site.features.heroLead']()}
        rest={m['site.features.heroRest']({ count: homepageCount(siteFeaturesMethodCount()) })}
        docs={docsPagePath('api')}
        aside={<SiteFeaturesFaces />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_FEATURES_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={MapTrifold}
          label={m['site.features.mapLabel']()}
          lead={m['site.features.mapLead']()}
          rest={m['site.features.mapRest']()}
        />
        {SITE_FEATURES_GROUPS().map((group) => (
          <SiteFeaturesGroup key={group.id} group={group} />
        ))}
      </HomepageSection>
      {agents ? (
        <SiteBand
          tone={FEATURE_TONES.VIOLET}
          icon={Robot}
          label={agents.label()}
          lead={m['site.features.agentsLead']()}
          rest={m['site.features.agentsRest']()}
        >
          <SiteFeaturesAgents />
        </SiteBand>
      ) : null}
      <HomepageSection tone={FEATURE_TONES.NEUTRAL} className="bg-border grid gap-px">
        <SiteIntro
          icon={Stack}
          label={m['site.features.surfacesLabel']()}
          lead={m['site.features.surfacesLead']({ count: SITE_FEATURES_SURFACE_ROWS().length })}
          rest={m['site.features.surfacesRest']()}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_FEATURES_RULE_FACTS} />
          <SiteFigure
            lead={m['site.features.surfacesFigureLead']()}
            rest={m['site.features.surfacesFigureRest']()}
          >
            <SiteFeaturesSurfaces />
          </SiteFigure>
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.features.questionsLead']()}
        rest={m['site.features.questionsRest']()}
        items={SITE_FEATURES_QUESTIONS()}
      />
    </SitePage>
  )
}
