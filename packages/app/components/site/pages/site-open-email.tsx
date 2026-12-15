import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSettingValues } from '@/components/site/pages/site-setting-values'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { SITE_SERVER_OPEN_EMAIL_VERSION } from '@/constants/site-changelog-server'
import {
  SITE_OPEN_EMAIL_COMPARED,
  SITE_OPEN_EMAIL_DIFFERENCES,
  SITE_OPEN_EMAIL_DOCS,
  SITE_OPEN_EMAIL_FACTS,
  SITE_OPEN_EMAIL_RULES,
  SITE_OPEN_EMAIL_SETUP,
  SITE_OPEN_EMAIL_VALUES,
  siteOpenEmailQuestions,
} from '@/constants/site-open-email'
import { ArrowsLeftRight, ListNumbers, NotEquals } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteOpenEmail() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.openEmail.heroLead']({ name: OPEN_EMAIL_NAME })}
        rest={m['site.openEmail.heroRest']({ name: OPEN_EMAIL_NAME, platform: APP_NAME })}
        docs={SITE_OPEN_EMAIL_DOCS}
        soon={!siteServerHas(SITE_SERVER_OPEN_EMAIL_VERSION)}
        aside={<SiteSettingValues values={SITE_OPEN_EMAIL_VALUES} />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_OPEN_EMAIL_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.openEmail.comparedLabel']()}
          lead={m['site.openEmail.comparedLead']()}
          rest={m['site.openEmail.comparedRest']({ name: OPEN_EMAIL_NAME, platform: APP_NAME })}
        />
        <SiteFigure>
          <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5 sm:p-6">
            <DocsBlocks blocks={SITE_OPEN_EMAIL_COMPARED} />
          </div>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListNumbers}
          label={m['site.openEmail.setupLabel']()}
          lead={m['site.openEmail.setupLead']()}
          rest={m['site.openEmail.setupRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5 sm:p-6">
              <DocsBlocks blocks={SITE_OPEN_EMAIL_SETUP} />
            </div>
          </SiteFigure>
          <HomepageFactList facts={SITE_OPEN_EMAIL_RULES} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={NotEquals}
          label={m['site.openEmail.differLabel']()}
          lead={m['site.openEmail.differLead']({ name: OPEN_EMAIL_NAME })}
          rest={m['site.openEmail.differRest']({ name: OPEN_EMAIL_NAME })}
        >
          <MoreLink to={SITE_OPEN_EMAIL_DOCS} className="mt-8">
            {m['site.openEmail.differLink']()}
          </MoreLink>
        </SiteIntro>
        <HomepageFactCards facts={SITE_OPEN_EMAIL_DIFFERENCES} className="lg:grid-cols-3" />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.openEmail.questionsRest']()}
        items={siteOpenEmailQuestions()}
      />
    </SitePage>
  )
}
