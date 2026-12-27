import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteLogsEntry } from '@/components/site/pages/site-logs-entry'
import { SiteLogsFiltered } from '@/components/site/pages/site-logs-filtered'
import { SiteLogsLive } from '@/components/site/pages/site-logs-live'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSteps } from '@/components/site/site-steps'
import { docsResourcePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_LOGS_ENTRY_FACTS,
  SITE_LOGS_FILTERS,
  SITE_LOGS_KEPT_FACTS,
  SITE_LOGS_PROGRAM_FACTS,
  SITE_LOGS_QUESTIONS,
  SITE_LOGS_STEPS,
} from '@/constants/site-logs'
import {
  SITE_OPERATIONS_SHORT_METHODS_CLASS,
  SITE_OPERATIONS_STEP_FIGURE_SHORT_CLASS,
} from '@/constants/site-operations'
import { DOCS_SAMPLE_LOGS_GET } from '@/constants/docs-samples/logs.generated'
import { Funnel, LockKey, MagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteLogs() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.logs.heroLead']()}
        rest={m['site.logs.heroRest']()}
        docs={docsResourcePath('logs')}
      >
        <SiteLogsLive />
      </SiteHero>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={MagnifyingGlass}
          label={m['site.logs.entryLabel']()}
          lead={m['site.logs.entryLead']()}
          rest={m['site.logs.entryRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.logs.entryFigureLead']()}
            rest={m['site.logs.entryFigureRest']()}
          >
            <SiteLogsEntry />
          </SiteFigure>
          <HomepageFactList facts={SITE_LOGS_ENTRY_FACTS} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Funnel}
          label={m['site.logs.findLabel']()}
          lead={m['site.logs.findLead']()}
          rest={m['site.logs.findRest']()}
        />
        <SiteSteps
          steps={SITE_LOGS_STEPS}
          label={m['site.logs.findSteps']()}
          tallest={SITE_LOGS_FILTERS.OUTCOME}
          figures={{
            [SITE_LOGS_FILTERS.KEY]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_SHORT_CLASS}>
                <SiteLogsFiltered filter={SITE_LOGS_FILTERS.KEY} />
              </div>
            ),
            [SITE_LOGS_FILTERS.OUTCOME]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_SHORT_CLASS}>
                <SiteLogsFiltered filter={SITE_LOGS_FILTERS.OUTCOME} />
              </div>
            ),
            [SITE_LOGS_FILTERS.OBJECT]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_SHORT_CLASS}>
                <SiteLogsFiltered filter={SITE_LOGS_FILTERS.OBJECT} />
              </div>
            ),
            [SITE_LOGS_FILTERS.TOOL]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_SHORT_CLASS}>
                <SiteLogsFiltered filter={SITE_LOGS_FILTERS.TOOL} />
              </div>
            ),
          }}
        />
        <HomepageFactCards facts={SITE_LOGS_PROGRAM_FACTS} />
      </HomepageSection>
      <SiteBand
        icon={LockKey}
        label={m['site.logs.keptLabel']()}
        lead={m['site.logs.keptLead']()}
        rest={m['site.logs.keptRest']()}
        facts={SITE_LOGS_KEPT_FACTS}
      >
        <SiteSamples sample={DOCS_SAMPLE_LOGS_GET} className="text-foreground" />
      </SiteBand>
      <SiteMethods resources={['logs']} className={SITE_OPERATIONS_SHORT_METHODS_CLASS} />
      <HomepageQuestions
        lead={m['site.logs.questionsLead']()}
        rest={m['site.logs.questionsRest']()}
        items={SITE_LOGS_QUESTIONS()}
      />
    </SitePage>
  )
}
