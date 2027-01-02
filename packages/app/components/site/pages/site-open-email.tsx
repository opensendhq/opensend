import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSettingValues } from '@/components/site/pages/site-setting-values'
import { SiteWayFront } from '@/components/site/pages/site-way-front'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SITE_CARD_CLASS, SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_OPEN_EMAIL_COMPARED,
  SITE_OPEN_EMAIL_DIFFERENCES,
  SITE_OPEN_EMAIL_DOCS,
  SITE_OPEN_EMAIL_FACTS,
  SITE_OPEN_EMAIL_RULES,
  SITE_OPEN_EMAIL_SETUP,
  siteOpenEmailQuestions,
  siteOpenEmailValues,
} from '@/constants/site-open-email'
import { SITE_SENDING_WAY_IDS, siteSendingToneOf } from '@/constants/site-sending'
import { ArrowsLeftRight, ListNumbers, NotEquals } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'

export function SiteOpenEmail() {
  return (
    <SitePage tone={siteSendingToneOf(SITE_SENDING_WAY_IDS.OPENEMAIL)}>
      <SiteHero
        lead={m['site.openEmail.heroLead']({ name: OPEN_EMAIL_NAME })}
        rest={m['site.openEmail.heroRest']({ name: OPEN_EMAIL_NAME, platform: APP_NAME })}
        docs={SITE_OPEN_EMAIL_DOCS}
        ownServer
        tag={{
          icon: OpenEmailMark,
          label: OPEN_EMAIL_NAME,
          plain: true,
          to: APP_PATHS.SENDING_OPEN_EMAIL,
        }}
        aside={<SiteSettingValues icon={OpenEmailMark} items={siteOpenEmailValues()} />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_OPEN_EMAIL_FACTS} />
      </HomepageSection>
      <SiteWayFront id={SITE_SENDING_WAY_IDS.OPENEMAIL} />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.openEmail.comparedLabel']()}
          lead={m['site.openEmail.comparedLead']()}
          rest={m['site.openEmail.comparedRest']({ name: OPEN_EMAIL_NAME, platform: APP_NAME })}
        />
        <SiteFigure>
          <div className={SITE_CARD_CLASS}>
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
            <div className={SITE_CARD_CLASS}>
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
