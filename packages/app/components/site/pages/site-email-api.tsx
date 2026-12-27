import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteEmailApiSend } from '@/components/site/pages/site-email-api-send'
import { SiteEmailApiStatus } from '@/components/site/pages/site-email-api-status'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteStacks } from '@/components/site/site-stacks'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH, DOCS_JSON, DOCS_TS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_EMAIL_API_DOORS,
  SITE_EMAIL_API_LIMITS,
  SITE_EMAIL_API_QUESTIONS,
  SITE_EMAIL_API_STATUSES,
  SITE_EMAIL_API_STEP_IDS,
  SITE_EMAIL_API_STEPS,
} from '@/constants/site-email-api'
import {
  DOCS_SAMPLE_EMAILS_BATCH,
  DOCS_SAMPLE_EMAILS_UPDATE,
} from '@/constants/docs-samples/emails.generated'
import { DoorOpen, Pulse, Stack } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteEmailApi() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.emailApi.heroLead']()}
        rest={m['site.emailApi.heroRest']()}
        docs={docsPagePath('sending')}
        aside={<SiteEmailApiSend />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_EMAIL_API_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Stack}
          label={m['site.emailApi.carryLabel']()}
          lead={m['site.emailApi.carryLead']()}
          rest={m['site.emailApi.carryRest']()}
        />
        <SiteSteps
          steps={SITE_EMAIL_API_STEPS}
          label={m['site.emailApi.carrySteps']()}
          figures={{
            [SITE_EMAIL_API_STEP_IDS.BATCH]: <SiteSamples sample={DOCS_SAMPLE_EMAILS_BATCH} />,
            [SITE_EMAIL_API_STEP_IDS.LATER]: <SiteSamples sample={DOCS_SAMPLE_EMAILS_UPDATE} />,
            [SITE_EMAIL_API_STEP_IDS.FILES]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sendAttachments}
                language={DOCS_JSON}
                caption={m['site.emailApi.captionFiles']()}
                copyLabel={m['site.emailApi.copy']()}
              />
            ),
            [SITE_EMAIL_API_STEP_IDS.TEMPLATE]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sendTemplate}
                language={DOCS_JSON}
                caption={m['site.emailApi.captionTemplate']()}
                copyLabel={m['site.emailApi.copy']()}
              />
            ),
            [SITE_EMAIL_API_STEP_IDS.RETRY]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sdkIdempotent}
                language={DOCS_TS}
                caption={m['site.emailApi.captionRetry']()}
                copyLabel={m['site.emailApi.copy']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.GREEN} className="bg-border grid gap-px">
        <SiteIntro
          icon={Pulse}
          label={m['site.emailApi.statusLabel']()}
          lead={m['site.emailApi.statusLead']()}
          rest={m['site.emailApi.statusRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.emailApi.statusFigureLead']()}
            rest={m['site.emailApi.statusFigureRest']()}
          >
            <SiteEmailApiStatus />
          </SiteFigure>
          <HomepageFactList facts={SITE_EMAIL_API_STATUSES} />
        </div>
      </HomepageSection>
      <SiteMethods resources={['emails']} />
      <SiteBand
        icon={DoorOpen}
        label={m['site.emailApi.doorsLabel']()}
        lead={m['site.emailApi.doorsLead']()}
        rest={m['site.emailApi.doorsRest']()}
        facts={SITE_EMAIL_API_DOORS}
      >
        <SiteSnippet
          code={DOCS_INDEX.snippets.cliCommands}
          language={DOCS_BASH}
          caption={m['site.emailApi.doorsCaption']()}
          copyLabel={m['site.emailApi.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <SiteStacks />
      <HomepageQuestions
        lead={m['site.emailApi.questionsLead']()}
        rest={m['site.emailApi.questionsRest']()}
        items={SITE_EMAIL_API_QUESTIONS()}
      />
    </SitePage>
  )
}
