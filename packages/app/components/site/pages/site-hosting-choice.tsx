import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteHostingChoiceGlance } from '@/components/site/pages/site-hosting-choice-glance'
import { SiteHostingChoiceSources } from '@/components/site/pages/site-hosting-choice-sources'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import {
  SITE_HOSTING_CHOICE_CHECKED,
  SITE_HOSTING_CHOICE_DOCS,
  SITE_HOSTING_CHOICE_ENGINE,
  SITE_HOSTING_CHOICE_FAVOUR,
  SITE_HOSTING_CHOICE_FITS_CLASS,
  SITE_HOSTING_CHOICE_MOVE,
  SITE_HOSTING_CHOICE_NOTE_CLASS,
  SITE_HOSTING_CHOICE_SAME,
  SITE_HOSTING_CHOICE_SOURCES,
  SITE_HOSTING_CHOICE_TABLE_CLASS,
  siteHostingChoiceCaseHead,
  siteHostingChoiceCaseRows,
  siteHostingChoiceCostHead,
  siteHostingChoiceCostNote,
  siteHostingChoiceCostRows,
  siteHostingChoiceQuestions,
  siteHostingChoiceSetupHead,
  siteHostingChoiceSetupRows,
} from '@/constants/site-hosting-choice'
import { dashboardDay } from '@/lib/dashboard-format'
import {
  ArrowRight,
  ArrowsLeftRight,
  Books,
  Coins,
  Columns,
  HardDrives,
  Signpost,
  ThumbsUp,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { ProductMark } from '@repo/ui/components/product-mark'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteHostingChoice() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.hostingChoice.heroLead']()}
        rest={m['site.hostingChoice.heroRest']()}
        actions={
          <>
            <Button asChild size="lg">
              <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
                {m['homepage.selfHost.cloudButton']()}
                <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={APP_PATHS.SELF_HOST} className="no-underline">
                <HardDrives />
                {m['homepage.selfHost.selfButton']()}
              </Link>
            </Button>
          </>
        }
        aside={<SiteHostingChoiceGlance />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_HOSTING_CHOICE_SAME} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Signpost}
          label={m['site.hostingChoice.casesLabel']()}
          lead={m['site.hostingChoice.casesLead']()}
          rest={m['site.hostingChoice.casesRest']()}
        />
        <div className={SITE_HOSTING_CHOICE_TABLE_CLASS}>
          <ResponsiveTable
            flush
            label={m['site.hostingChoice.casesTable']()}
            head={siteHostingChoiceCaseHead()}
            rows={siteHostingChoiceCaseRows()}
            cell={(value, column) =>
              column === 1 ? <span className={SITE_HOSTING_CHOICE_FITS_CLASS}>{value}</span> : value
            }
          />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Columns}
          label={m['site.hostingChoice.setupsLabel']()}
          lead={m['site.hostingChoice.setupsLead']()}
          rest={m['site.hostingChoice.setupsRest']({ platform: APP_NAME })}
        />
        <div className={SITE_HOSTING_CHOICE_TABLE_CLASS}>
          <ResponsiveTable
            flush
            label={m['site.hostingChoice.setupsTable']()}
            head={siteHostingChoiceSetupHead()}
            rows={siteHostingChoiceSetupRows()}
          />
        </div>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={ProductMark}
          plain
          label={PRODUCT_ENGINE_NAME}
          lead={m['site.hostingChoice.engineLead']()}
          rest={m['site.hostingChoice.engineRest']()}
        >
          <MoreLink to={SITE_HOSTING_CHOICE_DOCS} className="mt-8">
            {m['site.hostingChoice.engineLink']()}
          </MoreLink>
        </SiteIntro>
        <HomepageFactCards facts={SITE_HOSTING_CHOICE_ENGINE} className="lg:grid-cols-3" />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={ThumbsUp}
          label={m['site.hostingChoice.favourLabel']()}
          lead={m['site.hostingChoice.favourLead']()}
          rest={m['site.hostingChoice.favourRest']()}
        />
        <HomepageFactList facts={SITE_HOSTING_CHOICE_FAVOUR} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Coins}
          label={m['site.hostingChoice.costLabel']()}
          lead={m['site.hostingChoice.costLead']()}
          rest={m['site.hostingChoice.costRest']()}
        >
          <MoreLink to={APP_PATHS.PRICING} className="mt-8">
            {m['homepage.selfHost.cloudLink']()}
          </MoreLink>
        </SiteIntro>
        <div className={SITE_HOSTING_CHOICE_TABLE_CLASS}>
          <ResponsiveTable
            flush
            label={m['site.hostingChoice.costTable']()}
            head={siteHostingChoiceCostHead()}
            rows={siteHostingChoiceCostRows()}
          />
        </div>
        <p className={cn(HOMEPAGE_INSET_CLASS, SITE_HOSTING_CHOICE_NOTE_CLASS)}>
          {siteHostingChoiceCostNote()}
        </p>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.hostingChoice.moveLabel']()}
          lead={m['site.hostingChoice.moveLead']()}
          rest={m['site.hostingChoice.moveRest']()}
        />
        <SiteStepCells steps={SITE_HOSTING_CHOICE_MOVE} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Books}
          label={m['site.hostingChoice.sourcesLabel']()}
          lead={m['site.hostingChoice.sourcesLead']()}
          rest={m['site.hostingChoice.sourcesRest']({
            date: dashboardDay(SITE_HOSTING_CHOICE_CHECKED),
          })}
        />
        <div className={SITE_HOSTING_CHOICE_TABLE_CLASS}>
          <SiteHostingChoiceSources sources={SITE_HOSTING_CHOICE_SOURCES} />
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.hostingChoice.questionsRest']()}
        items={siteHostingChoiceQuestions()}
      />
    </SitePage>
  )
}
