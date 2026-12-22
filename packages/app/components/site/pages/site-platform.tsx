import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSelfHostServices } from '@/components/site/pages/site-self-host-services'
import { SiteSettingValues } from '@/components/site/pages/site-setting-values'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { SITE_SERVER_ENGINE_VERSION } from '@/constants/site-changelog-server'
import {
  SITE_PLATFORM_DOES,
  SITE_PLATFORM_FACTS,
  SITE_PLATFORM_LINK_FACTS,
  SITE_PLATFORM_RULES,
  sitePlatformQuestions,
  sitePlatformScopes,
  sitePlatformValues,
} from '@/constants/site-platform'
import { ArrowsLeftRight, Engine, Key, LinkSimple } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { AppMark } from '@repo/ui/components/app-mark'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SitePlatform() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.platform.heroLead']({ platform: APP_NAME })}
        rest={m['site.platform.heroRest']({ platform: APP_NAME })}
        docs={docsPagePath('sending')}
        tag={{ icon: AppMark, label: APP_NAME, plain: true }}
        aside={<SiteSettingValues icon={AppMark} items={sitePlatformValues()} />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_PLATFORM_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.platform.doesLabel']()}
          lead={m['site.platform.doesLead']()}
          rest={m['site.platform.doesRest']({ product: PRODUCT_NAME, platform: APP_NAME })}
        />
        <HomepageFactCards facts={SITE_PLATFORM_DOES} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Key}
          label={m['site.platform.scopesLabel']()}
          lead={m['site.platform.scopesLead']()}
          rest={m['site.platform.scopesRest']({ product: PRODUCT_NAME, platform: APP_NAME })}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5">
              <DocsBlocks blocks={sitePlatformScopes()} />
            </div>
          </SiteFigure>
          <HomepageFactList facts={SITE_PLATFORM_RULES} />
        </div>
      </HomepageSection>
      <SiteBand
        icon={LinkSimple}
        label={m['site.platform.linkLabel']()}
        lead={m['site.platform.linkLead']()}
        rest={m['site.platform.linkRest']({ product: PRODUCT_NAME, platform: APP_NAME })}
        facts={SITE_PLATFORM_LINK_FACTS}
      >
        <SiteSelfHostServices linked />
      </SiteBand>
      <HomepageSection tone={FEATURE_TONES.NEUTRAL}>
        <SiteIntro
          icon={Engine}
          label={m['site.selfHost.waySince']({ version: SITE_SERVER_ENGINE_VERSION })}
          lead={m['site.platform.engineLead']()}
          rest={m['site.platform.engineRestOut']({
            platform: APP_NAME,
            version: SITE_SERVER_ENGINE_VERSION,
          })}
        />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.platform.questionsRest']()}
        items={sitePlatformQuestions()}
      />
    </SitePage>
  )
}
