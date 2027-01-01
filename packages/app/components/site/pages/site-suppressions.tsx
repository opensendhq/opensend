import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSuppressionsList } from '@/components/site/pages/site-suppressions-list'
import { SiteBand } from '@/components/site/site-band'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { docsPagePath } from '@/constants/docs-nav'
import {
  SITE_SUPPRESSIONS_GUARDS,
  SITE_SUPPRESSIONS_QUESTIONS,
  SITE_SUPPRESSIONS_REASONS,
  SITE_SUPPRESSIONS_ANSWER_BODY,
  SITE_SUPPRESSIONS_ANSWER_STATUS,
  SITE_SUPPRESSIONS_RESOURCES,
  SITE_SUPPRESSIONS_STEP_IDS,
  SITE_SUPPRESSIONS_STEPS,
  SITE_SUPPRESSIONS_WAYS,
} from '@/constants/site-suppressions'
import {
  DOCS_SAMPLE_SUPPRESSIONS_CREATE,
  DOCS_SAMPLE_SUPPRESSIONS_LIST,
  DOCS_SAMPLE_SUPPRESSIONS_REMOVE,
} from '@/constants/docs-samples/suppressions.generated'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { ListChecks, PaperPlaneTilt, ShieldCheck } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteSuppressions() {
  return (
    <SitePage tone={FEATURE_TONES.GREEN}>
      <SiteHero
        lead={m['site.suppressions.heroLead']()}
        rest={m['site.suppressions.heroRest']()}
        docs={docsPagePath('suppressions')}
        aside={<SiteSuppressionsList />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_SUPPRESSIONS_REASONS} />
      </HomepageSection>
      <SiteBand
        icon={ShieldCheck}
        label={m['site.suppressions.whyLabel']()}
        lead={m['site.suppressions.whyLead']()}
        rest={m['site.suppressions.whyRest']()}
        facts={SITE_SUPPRESSIONS_GUARDS}
      >
        <SiteSnippet
          code={SITE_SUPPRESSIONS_ANSWER_BODY}
          language={CODE_LANGUAGES.JSON}
          caption={m['site.suppressions.answerCaption']({
            status: SITE_SUPPRESSIONS_ANSWER_STATUS,
          })}
          copyLabel={m['site.suppressions.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListChecks}
          label={m['site.suppressions.workLabel']()}
          lead={m['site.suppressions.workLead']()}
          rest={m['site.suppressions.workRest']()}
        />
        <SiteSteps
          steps={SITE_SUPPRESSIONS_STEPS}
          label={m['site.suppressions.workSteps']()}
          figures={{
            [SITE_SUPPRESSIONS_STEP_IDS.READ]: <SiteSamples sample={DOCS_SAMPLE_SUPPRESSIONS_LIST} />,
            [SITE_SUPPRESSIONS_STEP_IDS.ADD]: <SiteSamples sample={DOCS_SAMPLE_SUPPRESSIONS_CREATE} />,
            [SITE_SUPPRESSIONS_STEP_IDS.REMOVE]: <SiteSamples sample={DOCS_SAMPLE_SUPPRESSIONS_REMOVE} />,
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={PaperPlaneTilt}
          label={m['site.suppressions.sendLabel']()}
          lead={m['site.suppressions.sendLead']()}
          rest={m['site.suppressions.sendRest']({ platform: APP_NAME })}
        />
        <HomepageFactCards facts={SITE_SUPPRESSIONS_WAYS} />
      </HomepageSection>
      <SiteMethods resources={SITE_SUPPRESSIONS_RESOURCES} />
      <HomepageQuestions
        lead={m['site.suppressions.questionsLead']()}
        rest={m['site.suppressions.questionsRest']()}
        items={SITE_SUPPRESSIONS_QUESTIONS()}
      />
      <SiteEndStrip line={m['site.tools.strips.bounces']()}>
        <MoreLink to={docsPagePath('bounce-codes')}>
          {m['homepage.pages.docsBouncesTitle']()}
        </MoreLink>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.BOUNCE_DECODER)}>
          {m['site.tools.bounceDecoder.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
