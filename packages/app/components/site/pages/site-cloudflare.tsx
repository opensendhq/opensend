import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteCloudflareChoices } from '@/components/site/pages/site-cloudflare-choices'
import { SiteSendingWays } from '@/components/site/pages/site-sending-ways'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { DASHBOARD_SERVER_CLOUDFLARE_NAME } from '@/constants/dashboard-server'
import {
  SITE_CLOUDFLARE_CHECKED,
  SITE_CLOUDFLARE_DOCS,
  SITE_CLOUDFLARE_FACTS,
  SITE_CLOUDFLARE_PLAN,
  SITE_CLOUDFLARE_RULES,
  SITE_CLOUDFLARE_SOURCE,
  siteCloudflareOutWays,
  siteCloudflareQuestions,
  siteCloudflareSoon,
} from '@/constants/site-cloudflare'
import { SITE_SENDING_WAY_IDS } from '@/constants/site-sending'
import { dashboardDay } from '@/lib/dashboard-format'
import { ArrowSquareOut, Info, PaperPlaneTilt, Path } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteCloudflare() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        soon={siteCloudflareSoon()}
        lead={m['site.cloudflare.heroLead']({ name: DASHBOARD_SERVER_CLOUDFLARE_NAME })}
        rest={m['site.cloudflare.heroRest']()}
        docs={SITE_CLOUDFLARE_DOCS}
        ownServer
        tag={{ brand: SITE_SENDING_WAY_IDS.CLOUDFLARE, label: DASHBOARD_SERVER_CLOUDFLARE_NAME }}
        aside={<SiteCloudflareChoices />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_CLOUDFLARE_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Path}
          label={m['site.cloudflare.planLabel']()}
          lead={m['site.cloudflare.planLead']()}
          rest={m['site.cloudflare.planRest']()}
        />
        <SiteStepCells steps={SITE_CLOUDFLARE_PLAN} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={Info}
          label={m['site.cloudflare.rulesLabel']()}
          lead={m['site.cloudflare.rulesLead']()}
          rest={m['site.cloudflare.rulesRest']({ date: dashboardDay(SITE_CLOUDFLARE_CHECKED) })}
        >
          <Button asChild variant="outline" className="mt-8">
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
        </SiteIntro>
        <HomepageFactList facts={SITE_CLOUDFLARE_RULES} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={PaperPlaneTilt}
          label={m['site.cloudflare.untilLabel']()}
          lead={m['site.cloudflare.untilLead']()}
          rest={m['site.cloudflare.untilRest']({ platform: APP_NAME, openEmail: OPEN_EMAIL_NAME })}
        >
          <MoreLink to={APP_PATHS.SELF_HOST} className="mt-8">
            {m['site.cloudflare.untilLink']()}
          </MoreLink>
        </SiteIntro>
        <SiteSendingWays ways={siteCloudflareOutWays()} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.cloudflare.questionsRest']()}
        items={siteCloudflareQuestions()}
      />
    </SitePage>
  )
}
