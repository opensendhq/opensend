import {
  SITE_METRICS_API_FACTS,
  SITE_METRICS_DEFAULT_RANGE,
  SITE_METRICS_DOMAIN,
  SITE_METRICS_EVENT,
  SITE_METRICS_FACTS,
  SITE_METRICS_QUESTIONS,
  SITE_METRICS_RATE_FACTS,
  SITE_METRICS_STEP_CHART_HEIGHT,
  SITE_METRICS_STEP_IDS,
  SITE_METRICS_STEPS,
  siteMetricsDomainName,
  siteMetricsEventLabel,
} from '@/constants/site-metrics'
import {
  SITE_OPERATIONS_SAMPLES_CLASS,
  SITE_OPERATIONS_SHORT_METHODS_CLASS,
  SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS,
} from '@/constants/site-operations'
import { DOCS_SAMPLE_METRICS_GET } from '@/constants/docs-samples/metrics.generated'
import { SiteMetricsRates } from '@/components/site/pages/site-metrics-rates'
import { SiteMetricsBoard } from '@/components/site/pages/site-metrics-board'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { SiteMetricsHero } from '@/components/site/pages/site-metrics-hero'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { BracketsCurly, Funnel, Percent } from '@phosphor-icons/react'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteMethods } from '@/components/site/site-methods'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteSteps } from '@/components/site/site-steps'
import { SiteIntro } from '@/components/site/site-intro'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { docsResourcePath } from '@/constants/docs-nav'
import { SitePage } from '@/components/site/site-page'
import { SiteHero } from '@/components/site/site-hero'
import { SiteBand } from '@/components/site/site-band'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteMetrics() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.metrics.heroLead']()}
        rest={m['site.metrics.heroRest']()}
        docs={docsResourcePath('metrics')}
      >
        <SiteMetricsHero />
      </SiteHero>
      <HomepageSection>
        <HomepageFacts facts={SITE_METRICS_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Funnel}
          label={m['site.metrics.filterLabel']()}
          lead={m['site.metrics.filterLead']()}
          rest={m['site.metrics.filterRest']()}
        />
        <SiteSteps
          steps={SITE_METRICS_STEPS}
          label={m['site.metrics.filterSteps']()}
          figures={{
            [SITE_METRICS_STEP_IDS.DOMAIN]: (
              <div
                key={SITE_METRICS_STEP_IDS.DOMAIN}
                className={cn(SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS, 'content-start')}
              >
                <SiteMetricsBoard
                  range={SITE_METRICS_DEFAULT_RANGE}
                  domain={SITE_METRICS_DOMAIN}
                  filter={siteMetricsDomainName(SITE_METRICS_DOMAIN)}
                  height={SITE_METRICS_STEP_CHART_HEIGHT}
                />
              </div>
            ),
            [SITE_METRICS_STEP_IDS.EVENT]: (
              <div className={cn(SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS, 'content-start')}>
                <SiteMetricsBoard
                  range={SITE_METRICS_DEFAULT_RANGE}
                  event={SITE_METRICS_EVENT}
                  tiles={false}
                  filter={siteMetricsEventLabel(SITE_METRICS_EVENT)}
                />
              </div>
            ),
            [SITE_METRICS_STEP_IDS.PERIOD]: (
              <div className={cn(SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS, 'content-start')}>
                <SiteMetricsBoard
                  range={TIME_RANGES.CUSTOM}
                  tiles={false}
                  filter={TIME_RANGE_LABELS()[TIME_RANGES.CUSTOM]}
                />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Percent}
          label={m['site.metrics.ratesLabel']()}
          lead={m['site.metrics.ratesLead']()}
          rest={m['site.metrics.ratesRest']()}
        />
        <SiteFigure>
          <SiteMetricsRates />
        </SiteFigure>
        <HomepageFactCards facts={SITE_METRICS_RATE_FACTS} />
      </HomepageSection>
      <SiteBand
        icon={BracketsCurly}
        label={m['site.metrics.apiLabel']()}
        lead={m['site.metrics.apiLead']()}
        rest={m['site.metrics.apiRest']()}
        facts={SITE_METRICS_API_FACTS}
      >
        <SiteSamples
          sample={DOCS_SAMPLE_METRICS_GET}
          className={cn(SITE_OPERATIONS_SAMPLES_CLASS, 'text-foreground')}
        />
      </SiteBand>
      <SiteMethods resources={['metrics']} className={SITE_OPERATIONS_SHORT_METHODS_CLASS} />
      <HomepageQuestions
        lead={m['site.metrics.questionsLead']()}
        rest={m['site.metrics.questionsRest']()}
        items={SITE_METRICS_QUESTIONS()}
      />
    </SitePage>
  )
}
