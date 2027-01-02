import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSettingValues } from '@/components/site/pages/site-setting-values'
import { SiteWayFront } from '@/components/site/pages/site-way-front'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SitePosts } from '@/components/site/site-posts'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { SITE_CARD_CLASS, SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_CLOUDFLARE_CHECKS,
  SITE_CLOUDFLARE_COMPARED,
  SITE_CLOUDFLARE_DOCS,
  SITE_CLOUDFLARE_FACTS,
  SITE_CLOUDFLARE_RECORDS,
  SITE_CLOUDFLARE_RULES,
  SITE_CLOUDFLARE_SETUP,
  siteCloudflareQuestions,
  siteCloudflareRest,
  siteCloudflareValues,
} from '@/constants/site-cloudflare'
import {
  SITE_SENDING_WAY_IDS,
  siteSendingNoteOf,
  siteSendingToneOf,
} from '@/constants/site-sending'
import { SITE_CLOUDFLARE_CHECKED, SITE_CLOUDFLARE_SOURCE } from '@/constants/site-sending-sources'
import { dashboardDay } from '@/lib/dashboard-format'
import {
  ArrowSquareOut,
  ArrowsLeftRight,
  Globe,
  ListNumbers,
  NotEquals,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'

export function SiteCloudflare() {
  return (
    <SitePage tone={siteSendingToneOf(SITE_SENDING_WAY_IDS.CLOUDFLARE)}>
      <SiteHero
        note={siteSendingNoteOf(SITE_SENDING_WAY_IDS.CLOUDFLARE)}
        lead={m['site.cloudflare.heroLead']({ name: CLOUDFLARE_EMAIL_NAME })}
        rest={siteCloudflareRest()}
        docs={SITE_CLOUDFLARE_DOCS}
        ownServer
        tag={{
          brand: SITE_SENDING_WAY_IDS.CLOUDFLARE,
          label: CLOUDFLARE_EMAIL_NAME,
          to: APP_PATHS.SENDING_CLOUDFLARE,
        }}
        aside={<SiteSettingValues icon={HomepageMarkCloudflare} items={siteCloudflareValues()} />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_CLOUDFLARE_FACTS} />
      </HomepageSection>
      <SiteWayFront id={SITE_SENDING_WAY_IDS.CLOUDFLARE} />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.openEmail.comparedLabel']()}
          lead={m['site.cloudflare.comparedLead']()}
          rest={m['site.cloudflare.comparedRest']({
            name: CLOUDFLARE_EMAIL_NAME,
            platform: APP_NAME,
          })}
        />
        <SiteFigure>
          <div className={SITE_CARD_CLASS}>
            <DocsBlocks blocks={SITE_CLOUDFLARE_COMPARED} />
          </div>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListNumbers}
          label={m['site.openEmail.setupLabel']()}
          lead={m['site.cloudflare.setupLead']()}
          rest={m['site.cloudflare.setupRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <div className={SITE_CARD_CLASS}>
              <DocsBlocks blocks={SITE_CLOUDFLARE_SETUP} />
            </div>
          </SiteFigure>
          <HomepageFactList facts={SITE_CLOUDFLARE_CHECKS} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Globe}
          label={m['site.cloudflare.recordsLabel']()}
          lead={m['site.cloudflare.recordsLead']()}
          rest={m['site.cloudflare.recordsRest']()}
        />
        <SiteFigure>
          <div className={SITE_CARD_CLASS}>
            <DocsBlocks blocks={SITE_CLOUDFLARE_RECORDS} />
          </div>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={NotEquals}
          label={m['site.cloudflare.rulesLabel']()}
          lead={m['site.cloudflare.rulesLead']({ name: CLOUDFLARE_EMAIL_NAME })}
          rest={m['site.cloudflare.rulesRest']({ date: dashboardDay(SITE_CLOUDFLARE_CHECKED) })}
        >
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <MoreLink to={SITE_CLOUDFLARE_DOCS}>{m['site.openEmail.differLink']()}</MoreLink>
            <Button asChild variant="outline">
              <a
                href={SITE_CLOUDFLARE_SOURCE}
                target="_blank"
                rel="noreferrer"
                className="no-underline"
              >
                {m['site.cloudflare.rulesDocs']()}
                <ArrowSquareOut />
              </a>
            </Button>
          </div>
        </SiteIntro>
        <HomepageFactCards facts={SITE_CLOUDFLARE_RULES} className="lg:grid-cols-3" />
      </HomepageSection>
      <SitePosts tag={BLOG_TAG_IDS.CLOUDFLARE} />
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.cloudflare.questionsRest']()}
        items={siteCloudflareQuestions()}
      />
    </SitePage>
  )
}
