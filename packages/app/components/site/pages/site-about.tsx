import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAboutPlatform } from '@/components/site/pages/site-about-platform'
import { SiteAboutRepository } from '@/components/site/pages/site-about-repository'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_ABOUT_COMMITMENTS,
  SITE_ABOUT_FACTS,
  SITE_ABOUT_RULES,
  SITE_ABOUT_WHY,
  siteAboutHeroRest,
  siteAboutPlatformLead,
  siteAboutPlatformRest,
  siteAboutQuestions,
  siteAboutWhyRest,
} from '@/constants/site-about'
import { HandHeart, ListChecks, ShieldCheck, Stack } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteAbout() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero lead={m['site.about.heroLead']()} rest={siteAboutHeroRest()} docs={APP_PATHS.DOCS} />
      <HomepageSection>
        <HomepageFacts facts={SITE_ABOUT_FACTS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={HandHeart}
          label={m['site.about.whyLabel']()}
          lead={m['site.about.whyLead']()}
          rest={siteAboutWhyRest()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.about.whyFigureLead']()}
            rest={m['site.about.whyFigureRest']()}
          >
            <SiteAboutRepository />
          </SiteFigure>
          <HomepageFactList facts={SITE_ABOUT_WHY} />
        </div>
      </HomepageSection>
      <SiteBand
        icon={Stack}
        label={m['site.about.platformLabel']()}
        lead={siteAboutPlatformLead()}
        rest={siteAboutPlatformRest()}
      >
        <SiteAboutPlatform />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ShieldCheck}
          label={m['site.about.commitLabel']()}
          lead={m['site.about.commitLead']()}
          rest={m['site.about.commitRest']()}
        />
        <SiteSignposts posts={SITE_ABOUT_COMMITMENTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListChecks}
          label={m['site.about.rulesLabel']()}
          lead={m['site.about.rulesLead']()}
          rest={m['site.about.rulesRest']()}
        />
        <SiteSignposts posts={SITE_ABOUT_RULES} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.about.questionsLead']()}
        rest={m['site.about.questionsRest']()}
        items={siteAboutQuestions()}
      />
    </SitePage>
  )
}
