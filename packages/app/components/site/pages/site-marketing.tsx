import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAudiencesContact } from '@/components/site/pages/site-audiences-contact'
import { SiteBroadcastsReport } from '@/components/site/pages/site-broadcasts-report'
import { SiteBroadcastsRun } from '@/components/site/pages/site-broadcasts-run'
import { SiteMetricsBoard } from '@/components/site/pages/site-metrics-board'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteBand } from '@/components/site/site-band'
import { SiteBuiltFor } from '@/components/site/site-built-for'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteGate } from '@/components/site/site-gate'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteLetters } from '@/components/site/site-letters'
import { SitePage } from '@/components/site/site-page'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_PRODUCT_FIGURES } from '@/constants/homepage-figures'
import { HOMEPAGE_PRODUCT_SLOT_CLASS, HOMEPAGE_PRODUCT_VIEWS } from '@/constants/homepage-product'
import { SITE_STEPS_CLASS, SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { SITE_BUILT_FOR_IDS } from '@/constants/site-built-for'
import { SITE_LETTERS_MARKETING, SITE_LETTERS_TEMPLATES_PATH } from '@/constants/site-letters'
import {
  SITE_MARKETING_AUDIENCES_PATH,
  SITE_MARKETING_AUTOMATIONS_PATH,
  SITE_MARKETING_FACTS,
  SITE_MARKETING_METRICS_PATH,
  SITE_MARKETING_PEOPLE_FACTS,
  SITE_MARKETING_SEND_FACTS,
  SITE_MARKETING_SIGNPOSTS,
  siteMarketingQuestions,
} from '@/constants/site-marketing'
import { SITE_METRICS_DEFAULT_RANGE, SITE_METRICS_RATE_FACTS } from '@/constants/site-metrics'
import {
  ChartLine,
  EnvelopeOpen,
  FlowArrow,
  Megaphone,
  PencilRuler,
  PresentationChart,
  SquaresFour,
  UsersThree,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteMarketing() {
  const Editor = HOMEPAGE_PRODUCT_FIGURES[HOMEPAGE_PRODUCT_VIEWS.EDITOR]
  const Flow = HOMEPAGE_PRODUCT_FIGURES[HOMEPAGE_PRODUCT_VIEWS.AUTOMATIONS]

  return (
    <SitePage tone={FEATURE_TONES.GREEN} related={false}>
      <SiteHero
        tag={{ icon: PresentationChart, label: m['homepage.pages.marketingTitle']() }}
        lead={m['site.marketing.heroLead']()}
        rest={m['site.marketing.heroRest']()}
        docs={docsPagePath('broadcasts')}
        aside={<SiteBroadcastsRun />}
      />
      <SiteBuiltFor current={SITE_BUILT_FOR_IDS.MARKETING} />
      <HomepageSection>
        <HomepageFacts facts={SITE_MARKETING_FACTS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.AMBER} className="bg-border grid gap-px">
        <SiteIntro
          icon={PencilRuler}
          label={m['site.marketing.writeLabel']()}
          lead={m['site.marketing.writeLead']()}
          rest={m['site.marketing.writeRest']()}
        />
        <SiteFigure
          lead={m['site.marketing.writeFigureLead']()}
          rest={m['site.marketing.writeFigureRest']()}
        >
          <SiteGate className={HOMEPAGE_PRODUCT_SLOT_CLASS}>
            <Editor />
          </SiteGate>
          <MoreLink to={SITE_LETTERS_TEMPLATES_PATH}>{m['site.marketing.writeLink']()}</MoreLink>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.AMBER}>
        <SiteIntro
          icon={EnvelopeOpen}
          label={m['site.marketing.lettersLabel']()}
          lead={m['site.marketing.lettersLead']()}
          rest={m['site.marketing.lettersRest']()}
        />
        <SiteLetters letters={SITE_LETTERS_MARKETING} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={UsersThree}
          label={m['site.marketing.peopleLabel']()}
          lead={m['site.marketing.peopleLead']()}
          rest={m['site.marketing.peopleRest']()}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_MARKETING_PEOPLE_FACTS} />
          <SiteFigure
            lead={m['site.marketing.peopleFigureLead']()}
            rest={m['site.marketing.peopleFigureRest']()}
          >
            <SiteAudiencesContact />
            <MoreLink to={SITE_MARKETING_AUDIENCES_PATH}>{m['site.marketing.peopleLink']()}</MoreLink>
          </SiteFigure>
        </div>
      </HomepageSection>
      <SiteBand
        icon={Megaphone}
        label={m['site.marketing.sendLabel']()}
        lead={m['site.marketing.sendLead']()}
        rest={m['site.marketing.sendRest']()}
        facts={SITE_MARKETING_SEND_FACTS}
      >
        <SiteBroadcastsReport />
      </SiteBand>
      <HomepageSection tone={FEATURE_TONES.VIOLET} className="bg-border grid gap-px">
        <SiteIntro
          icon={FlowArrow}
          label={m['site.marketing.flowLabel']()}
          lead={m['site.marketing.flowLead']()}
          rest={m['site.marketing.flowRest']()}
        />
        <SiteFigure
          lead={m['site.marketing.flowFigureLead']()}
          rest={m['site.marketing.flowFigureRest']()}
        >
          <SiteGate prerendered className={HOMEPAGE_PRODUCT_SLOT_CLASS}>
            <Flow />
          </SiteGate>
          <MoreLink to={SITE_MARKETING_AUTOMATIONS_PATH}>{m['site.marketing.flowLink']()}</MoreLink>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={ChartLine}
          label={m['site.marketing.measureLabel']()}
          lead={m['site.marketing.measureLead']()}
          rest={m['site.marketing.measureRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.marketing.measureFigureLead']()}
            rest={m['site.marketing.measureFigureRest']()}
          >
            <SiteMetricsBoard range={SITE_METRICS_DEFAULT_RANGE} />
            <MoreLink to={SITE_MARKETING_METRICS_PATH}>{m['site.marketing.measureLink']()}</MoreLink>
          </SiteFigure>
          <HomepageFactList facts={SITE_METRICS_RATE_FACTS} />
        </div>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.NEUTRAL} className="bg-border grid gap-px">
        <SiteIntro
          icon={SquaresFour}
          label={m['site.marketing.moreLabel']()}
          lead={m['site.marketing.moreLead']()}
          rest={m['site.marketing.moreRest']()}
        />
        <SiteSignposts posts={SITE_MARKETING_SIGNPOSTS} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.marketing.questionsLead']()}
        rest={m['site.marketing.questionsRest']()}
        items={siteMarketingQuestions()}
      />
    </SitePage>
  )
}
