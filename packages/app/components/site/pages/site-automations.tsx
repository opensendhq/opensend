import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAutomationsFlow } from '@/components/site/pages/site-automations-flow'
import { SiteAutomationsRun } from '@/components/site/pages/site-automations-run'
import { SiteAutomationsRuns } from '@/components/site/pages/site-automations-runs'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_AUTOMATIONS_LIMITS,
  SITE_AUTOMATIONS_QUESTIONS,
  SITE_AUTOMATIONS_RESOURCES,
  SITE_AUTOMATIONS_RULES,
  SITE_AUTOMATIONS_START_IDS,
  SITE_AUTOMATIONS_START_STEPS,
  SITE_AUTOMATIONS_STARTER_COUNT,
  SITE_AUTOMATIONS_STARTER_CYCLE_MS,
  SITE_AUTOMATIONS_STARTER_ORDER,
  SITE_AUTOMATIONS_STARTER_STEPS,
  SITE_AUTOMATIONS_STATUSES,
  SITE_AUTOMATIONS_TRIGGERS,
} from '@/constants/site-automations'
import { DOCS_SAMPLE_AUTOMATIONS_ENROLL } from '@/constants/docs-samples/automations.generated'
import { DOCS_SAMPLE_EVENTS_SEND } from '@/constants/docs-samples/events.generated'
import { Lightning, ListChecks, SealCheck, Signpost } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteAutomations() {
  return (
    <SitePage tone={FEATURE_TONES.VIOLET}>
      <SiteHero
        lead={m['site.automations.heroLead']()}
        rest={m['site.automations.heroRest']()}
        docs={docsPagePath('automations')}
        aside={<SiteAutomationsRun />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_AUTOMATIONS_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Lightning}
          label={m['site.automations.startLabel']()}
          lead={m['site.automations.startLead']()}
          rest={m['site.automations.startRest']()}
        />
        <SiteSteps
          steps={SITE_AUTOMATIONS_START_STEPS}
          label={m['site.automations.startSteps']()}
          figures={{
            [SITE_AUTOMATIONS_START_IDS.EVENT]: <SiteSamples sample={DOCS_SAMPLE_EVENTS_SEND} />,
            [SITE_AUTOMATIONS_START_IDS.PAYMENT]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.eventFromPayment}
                language={CODE_LANGUAGES.TS}
                caption={m['site.automations.startCaption']()}
                copyLabel={m['site.automations.copy']()}
              />
            ),
            [SITE_AUTOMATIONS_START_IDS.ENROL]: <SiteSamples sample={DOCS_SAMPLE_AUTOMATIONS_ENROLL} />,
          }}
        />
        <HomepageFactCards facts={SITE_AUTOMATIONS_TRIGGERS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Signpost}
          label={m['site.automations.startersLabel']()}
          lead={m['site.automations.startersLead']()}
          rest={m['site.automations.startersRest']({ count: SITE_AUTOMATIONS_STARTER_COUNT() })}
        />
        <SiteSteps
          reversed
          steps={SITE_AUTOMATIONS_STARTER_STEPS}
          label={m['site.automations.startersSteps']()}
          cycleMs={SITE_AUTOMATIONS_STARTER_CYCLE_MS}
          figures={Object.fromEntries(
            SITE_AUTOMATIONS_STARTER_ORDER.map((id) => [id, <SiteAutomationsFlow key={id} starter={id} />]),
          )}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListChecks}
          label={m['site.automations.runsLabel']()}
          lead={m['site.automations.runsLead']()}
          rest={m['site.automations.runsRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.automations.runsFigureLead']()}
            rest={m['site.automations.runsFigureRest']()}
          >
            <SiteAutomationsRuns />
          </SiteFigure>
          <HomepageFactList facts={SITE_AUTOMATIONS_STATUSES} />
        </div>
      </HomepageSection>
      <SiteBand
        icon={SealCheck}
        label={m['site.automations.rulesLabel']()}
        lead={m['site.automations.rulesLead']()}
        rest={m['site.automations.rulesRest']()}
        facts={SITE_AUTOMATIONS_RULES}
      >
        <SiteSnippet
          code={DOCS_INDEX.snippets.branchByPlan}
          language={CODE_LANGUAGES.TS}
          caption={m['site.automations.codeCaption']()}
          copyLabel={m['site.automations.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <SiteMethods resources={SITE_AUTOMATIONS_RESOURCES} />
      <HomepageQuestions
        lead={m['site.automations.questionsLead']()}
        rest={m['site.automations.questionsRest']()}
        items={SITE_AUTOMATIONS_QUESTIONS()}
      />
    </SitePage>
  )
}
