import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSettingValues } from '@/components/site/pages/site-setting-values'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SitePosts } from '@/components/site/site-posts'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { SITE_CARD_CLASS, SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_AMAZON_SES_CHECKED,
  SITE_AMAZON_SES_CHECKS,
  SITE_AMAZON_SES_COMPARED,
  SITE_AMAZON_SES_DOCS,
  SITE_AMAZON_SES_FACTS,
  SITE_AMAZON_SES_RECORDS,
  SITE_AMAZON_SES_RULES,
  SITE_AMAZON_SES_SETUP,
  SITE_AMAZON_SES_SOURCE,
  siteAmazonSesQuestions,
  siteAmazonSesRest,
  siteAmazonSesSoon,
  siteAmazonSesValues,
} from '@/constants/site-amazon-ses'
import { SITE_SENDING_WAY_IDS, siteSendingNoteOf } from '@/constants/site-sending'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { dashboardDay } from '@/lib/dashboard-format'
import {
  ArrowSquareOut,
  ArrowsLeftRight,
  Globe,
  ListNumbers,
  NotEquals,
} from '@phosphor-icons/react'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteAmazonSes() {
  return (
    <SitePage tone={siteAmazonSesSoon() ? FEATURE_TONES.NEUTRAL : FEATURE_TONES.BLUE}>
      <SiteHero
        note={siteSendingNoteOf(SITE_SENDING_WAY_IDS.AMAZON_SES)}
        lead={m['site.cloudflare.heroLead']({ name: AMAZON_SES_NAME })}
        rest={siteAmazonSesRest()}
        docs={SITE_AMAZON_SES_DOCS}
        ownServer
        tag={{ brand: SITE_SENDING_WAY_IDS.AMAZON_SES, label: AMAZON_SES_NAME }}
        aside={<SiteSettingValues icon={HomepageMarkAmazonSes} items={siteAmazonSesValues()} />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_AMAZON_SES_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.openEmail.comparedLabel']()}
          lead={m['site.amazonSes.comparedLead']()}
          rest={m['site.amazonSes.comparedRest']({ name: AMAZON_SES_NAME, platform: APP_NAME })}
        />
        <SiteFigure>
          <div className={SITE_CARD_CLASS}>
            <DocsBlocks blocks={SITE_AMAZON_SES_COMPARED} />
          </div>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListNumbers}
          label={m['site.openEmail.setupLabel']()}
          lead={m['site.amazonSes.setupLead']()}
          rest={m['site.amazonSes.setupRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <div className={SITE_CARD_CLASS}>
              <DocsBlocks blocks={SITE_AMAZON_SES_SETUP} />
            </div>
          </SiteFigure>
          <HomepageFactList facts={SITE_AMAZON_SES_CHECKS} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Globe}
          label={m['site.cloudflare.recordsLabel']()}
          lead={m['site.amazonSes.recordsLead']()}
          rest={m['site.amazonSes.recordsRest']()}
        />
        <SiteFigure>
          <div className={SITE_CARD_CLASS}>
            <DocsBlocks blocks={SITE_AMAZON_SES_RECORDS} />
          </div>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={NotEquals}
          label={m['site.cloudflare.rulesLabel']()}
          lead={m['site.cloudflare.rulesLead']({ name: AMAZON_SES_NAME })}
          rest={m['site.amazonSes.rulesRest']({ date: dashboardDay(SITE_AMAZON_SES_CHECKED) })}
        >
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <MoreLink to={SITE_AMAZON_SES_DOCS}>{m['site.openEmail.differLink']()}</MoreLink>
            <Button asChild variant="outline">
              <a
                href={SITE_AMAZON_SES_SOURCE}
                target="_blank"
                rel="noreferrer"
                className="no-underline"
              >
                {m['site.amazonSes.rulesDocs']()}
                <ArrowSquareOut />
              </a>
            </Button>
          </div>
        </SiteIntro>
        <HomepageFactCards facts={SITE_AMAZON_SES_RULES} className="lg:grid-cols-3" />
      </HomepageSection>
      <SitePosts tag={BLOG_TAG_IDS.AMAZON_SES} />
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.cloudflare.questionsRest']()}
        items={siteAmazonSesQuestions()}
      />
      <SiteEndStrip line={m['site.tools.strips.costs']()}>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.SES_COST_CALCULATOR)}>
          {m['site.tools.sesCostCalculator.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
