import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteBroadcastsCopy } from '@/components/site/pages/site-broadcasts-copy'
import { SiteBroadcastsList } from '@/components/site/pages/site-broadcasts-list'
import { SiteBroadcastsReport } from '@/components/site/pages/site-broadcasts-report'
import { SiteBroadcastsRun } from '@/components/site/pages/site-broadcasts-run'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteLetters } from '@/components/site/site-letters'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSteps } from '@/components/site/site-steps'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_BROADCASTS_COUNTS,
  SITE_BROADCASTS_LIMITS,
  SITE_BROADCASTS_QUESTIONS,
  SITE_BROADCASTS_RESOURCES,
  SITE_BROADCASTS_SLOTS,
  SITE_BROADCASTS_STATUSES,
  SITE_BROADCASTS_STEP_IDS,
  SITE_BROADCASTS_STEPS,
} from '@/constants/site-broadcasts'
import {
  SITE_LETTERS_FEW,
  SITE_LETTERS_MARKETING,
  SITE_LETTERS_TEMPLATES_PATH,
} from '@/constants/site-letters'
import {
  DOCS_SAMPLE_BROADCASTS_CREATE,
  DOCS_SAMPLE_BROADCASTS_DUPLICATE,
  DOCS_SAMPLE_BROADCASTS_SEND,
  DOCS_SAMPLE_BROADCASTS_TEST,
  DOCS_SAMPLE_BROADCASTS_UPDATE,
} from '@/constants/docs-samples/broadcasts.generated'
import {
  ChartBar,
  EnvelopeOpen,
  IdentificationCard,
  ListChecks,
  Path,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteBroadcasts() {
  return (
    <SitePage tone={FEATURE_TONES.GREEN}>
      <SiteHero
        lead={m['site.broadcasts.heroLead']()}
        rest={m['site.broadcasts.heroRest']()}
        docs={docsPagePath('broadcasts')}
        aside={<SiteBroadcastsRun />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_BROADCASTS_LIMITS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.AMBER}>
        <SiteIntro
          icon={EnvelopeOpen}
          label={m['site.broadcasts.startLabel']()}
          lead={m['site.broadcasts.startLead']()}
          rest={m['site.broadcasts.startRest']()}
        />
        <SiteLetters letters={SITE_LETTERS_MARKETING.slice(0, SITE_LETTERS_FEW)}>
          <MoreLink to={SITE_LETTERS_TEMPLATES_PATH}>{m['site.marketing.writeLink']()}</MoreLink>
        </SiteLetters>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Path}
          label={m['site.broadcasts.pathLabel']()}
          lead={m['site.broadcasts.pathLead']()}
          rest={m['site.broadcasts.pathRest']()}
        />
        <SiteSteps
          steps={SITE_BROADCASTS_STEPS}
          label={m['site.broadcasts.pathSteps']()}
          figures={{
            [SITE_BROADCASTS_STEP_IDS.DRAFT]: <SiteSamples sample={DOCS_SAMPLE_BROADCASTS_CREATE} />,
            [SITE_BROADCASTS_STEP_IDS.TEST]: <SiteSamples sample={DOCS_SAMPLE_BROADCASTS_TEST} />,
            [SITE_BROADCASTS_STEP_IDS.SEND]: <SiteSamples sample={DOCS_SAMPLE_BROADCASTS_SEND} />,
            [SITE_BROADCASTS_STEP_IDS.CHANGE]: <SiteSamples sample={DOCS_SAMPLE_BROADCASTS_UPDATE} />,
            [SITE_BROADCASTS_STEP_IDS.AGAIN]: <SiteSamples sample={DOCS_SAMPLE_BROADCASTS_DUPLICATE} />,
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={IdentificationCard}
          label={m['site.broadcasts.copyLabel']()}
          lead={m['site.broadcasts.copyLead']()}
          rest={m['site.broadcasts.copyRest']()}
        />
        <SiteBroadcastsCopy />
        <HomepageFactCards facts={SITE_BROADCASTS_SLOTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListChecks}
          label={m['site.broadcasts.listLabel']()}
          lead={m['site.broadcasts.listLead']()}
          rest={m['site.broadcasts.listRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.broadcasts.listFigureLead']()}
            rest={m['site.broadcasts.listFigureRest']()}
          >
            <SiteBroadcastsList />
          </SiteFigure>
          <HomepageFactList facts={SITE_BROADCASTS_STATUSES} />
        </div>
      </HomepageSection>
      <SiteBand
        icon={ChartBar}
        label={m['site.broadcasts.reportLabel']()}
        lead={m['site.broadcasts.reportLead']()}
        rest={m['site.broadcasts.reportRest']()}
        facts={SITE_BROADCASTS_COUNTS}
      >
        <SiteBroadcastsReport />
      </SiteBand>
      <SiteMethods resources={SITE_BROADCASTS_RESOURCES} />
      <HomepageQuestions
        lead={m['site.broadcasts.questionsLead']()}
        rest={m['site.broadcasts.questionsRest']()}
        items={SITE_BROADCASTS_QUESTIONS()}
      />
    </SitePage>
  )
}
