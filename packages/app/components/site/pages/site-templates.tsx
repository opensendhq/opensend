import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteTemplatesBlocks } from '@/components/site/pages/site-templates-blocks'
import { SiteTemplatesStudio } from '@/components/site/pages/site-templates-studio'
import { SiteTemplatesVersions } from '@/components/site/pages/site-templates-versions'
import { SiteBand } from '@/components/site/site-band'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteLetters } from '@/components/site/site-letters'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { SITE_LETTERS_KINDS } from '@/constants/site-letters'
import {
  SITE_TEMPLATES_BLOCK_FACTS,
  SITE_TEMPLATES_LIMITS,
  SITE_TEMPLATES_QUESTIONS,
  SITE_TEMPLATES_RULES,
  SITE_TEMPLATES_STEP_IDS,
  SITE_TEMPLATES_STEPS,
  SITE_TEMPLATES_VARIABLE,
  SITE_TEMPLATES_VERSION_FACTS,
} from '@/constants/site-templates'
import {
  DOCS_SAMPLE_TEMPLATES_CREATE,
  DOCS_SAMPLE_TEMPLATES_PUBLISH,
  DOCS_SAMPLE_TEMPLATES_TEST,
} from '@/constants/docs-samples/templates.generated'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import {
  ClockCounterClockwise,
  EnvelopeOpen,
  PaperPlaneTilt,
  RocketLaunch,
  SquaresFour,
} from '@phosphor-icons/react'
import { DASHBOARD_TEMPLATE_VERSIONS_MAX } from '@repo/api/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteTemplates() {
  return (
    <SitePage tone={FEATURE_TONES.AMBER}>
      <SiteHero
        lead={m['site.templates.heroLead']()}
        rest={m['site.templates.heroRest']({ variable: SITE_TEMPLATES_VARIABLE })}
        docs={docsPagePath('templates')}
      >
        <SiteTemplatesStudio />
      </SiteHero>
      <HomepageSection>
        <HomepageFacts facts={SITE_TEMPLATES_LIMITS} />
      </HomepageSection>
      <HomepageSection>
        <SiteIntro
          icon={EnvelopeOpen}
          label={m['site.templates.galleryLabel']()}
          lead={m['site.templates.galleryLead']()}
          rest={m['site.templates.galleryRest']()}
        />
        <SiteLetters letters={SITE_LETTERS_KINDS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={SquaresFour}
          label={m['site.templates.blocksLabel']()}
          lead={m['site.templates.blocksLead']()}
          rest={m['site.templates.blocksRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.templates.blocksFigureLead']()}
            rest={m['site.templates.blocksFigureRest']()}
          >
            <SiteTemplatesBlocks />
          </SiteFigure>
          <HomepageFactList facts={SITE_TEMPLATES_BLOCK_FACTS} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={RocketLaunch}
          label={m['site.templates.flowLabel']()}
          lead={m['site.templates.flowLead']()}
          rest={m['site.templates.flowRest']()}
        />
        <SiteSteps
          steps={SITE_TEMPLATES_STEPS}
          label={m['site.templates.flowSteps']()}
          figures={{
            [SITE_TEMPLATES_STEP_IDS.DRAFT]: <SiteSamples sample={DOCS_SAMPLE_TEMPLATES_CREATE} />,
            [SITE_TEMPLATES_STEP_IDS.TEST]: <SiteSamples sample={DOCS_SAMPLE_TEMPLATES_TEST} />,
            [SITE_TEMPLATES_STEP_IDS.PUBLISH]: <SiteSamples sample={DOCS_SAMPLE_TEMPLATES_PUBLISH} />,
            [SITE_TEMPLATES_STEP_IDS.SEND]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sendTemplate}
                language={CODE_LANGUAGES.JSON}
                caption={m['site.templates.captionSend']()}
                copyLabel={m['site.templates.copy']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <SiteBand
        icon={ClockCounterClockwise}
        label={m['site.templates.versionsLabel']()}
        lead={m['site.templates.versionsLead']()}
        rest={m['site.templates.versionsRest']({ count: DASHBOARD_TEMPLATE_VERSIONS_MAX })}
        facts={SITE_TEMPLATES_VERSION_FACTS}
      >
        <SiteTemplatesVersions />
      </SiteBand>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={PaperPlaneTilt}
          label={m['site.templates.rulesLabel']()}
          lead={m['site.templates.rulesLead']()}
          rest={m['site.templates.rulesRest']()}
        />
        <HomepageFactCards facts={SITE_TEMPLATES_RULES} />
      </HomepageSection>
      <SiteMethods resources={['templates']} />
      <HomepageQuestions
        lead={m['site.templates.questionsLead']()}
        rest={m['site.templates.questionsRest']()}
        items={SITE_TEMPLATES_QUESTIONS()}
      />
      <SiteEndStrip line={m['site.tools.strips.html']()}>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.HTML_EMAIL_CHECKER)}>
          {m['site.tools.htmlEmailChecker.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
