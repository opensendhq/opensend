import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteApiKeysShown } from '@/components/site/pages/site-api-keys-shown'
import { SiteDomainsRecords } from '@/components/site/pages/site-domains-records'
import { SiteLogsEntry } from '@/components/site/pages/site-logs-entry'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteBand } from '@/components/site/site-band'
import { SiteBuiltFor } from '@/components/site/site-built-for'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteGate } from '@/components/site/site-gate'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteStacks } from '@/components/site/site-stacks'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH, DOCS_TS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_DOORS } from '@/constants/homepage'
import { HOMEPAGE_DOOR_STEPS } from '@/constants/homepage-send'
import { HOMEPAGE_SANDBOX_FIGURE } from '@/constants/homepage-figures'
import { HOMEPAGE_SANDBOX_PATH, HOMEPAGE_SANDBOX_SLOT_CLASS } from '@/constants/homepage-sandbox'
import { SITE_BUILT_FOR_IDS } from '@/constants/site-built-for'
import {
  SITE_DEVELOPERS_FACTS,
  SITE_DEVELOPERS_FILE,
  SITE_DEVELOPERS_HOOK_FILE,
  SITE_DEVELOPERS_LOGS_PATH,
  SITE_DEVELOPERS_SIGNPOSTS,
  SITE_DEVELOPERS_STEP_IDS,
  SITE_DEVELOPERS_STEPS,
  siteDevelopersQuestions,
} from '@/constants/site-developers'
import { SITE_OPERATIONS_STEP_FIGURE_CLASS } from '@/constants/site-operations'
import { SITE_WEBHOOKS_LIMITS } from '@/constants/site-webhooks'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'
import {
  BookOpenText,
  Code,
  DoorOpen,
  Flask,
  RocketLaunch,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteDevelopers() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE} related={false}>
      <SiteHero
        tag={{ icon: Code, label: m['homepage.pages.developersTitle']() }}
        lead={m['site.developers.heroLead']()}
        rest={m['site.developers.heroRest']()}
        docs={docsPagePath('sdk')}
        aside={
          <SiteSnippet
            code={DOCS_INDEX.snippets.firstEmail}
            language={DOCS_TS}
            caption={<CodeFileCaption name={SITE_DEVELOPERS_FILE} />}
            copyLabel={m['site.developers.copy']()}
          />
        }
      />
      <SiteBuiltFor current={SITE_BUILT_FOR_IDS.DEVELOPERS} />
      <HomepageSection>
        <HomepageFacts facts={SITE_DEVELOPERS_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={DoorOpen}
          label={m['site.developers.doorsLabel']()}
          lead={m['site.developers.doorsLead']()}
          rest={m['site.developers.doorsRest']()}
        />
        <SiteSteps
          steps={HOMEPAGE_DOOR_STEPS}
          label={m['site.developers.doorsSteps']()}
          tallest={HOMEPAGE_DOORS.REST}
          figures={{
            [HOMEPAGE_DOORS.CODE]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sdkCalls}
                language={DOCS_TS}
                caption={m['homepage.send.captionCode']()}
                copyLabel={m['site.developers.copy']()}
              />
            ),
            [HOMEPAGE_DOORS.REST]: <SiteSamples sample={DOCS_SAMPLE_EMAILS_SEND} />,
            [HOMEPAGE_DOORS.TERMINAL]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.cliCommands}
                language={DOCS_BASH}
                caption={m['homepage.send.captionTerminal']()}
                copyLabel={m['site.developers.copy']()}
              />
            ),
            [HOMEPAGE_DOORS.AGENT]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.mcpCall}
                language={DOCS_BASH}
                caption={m['site.agents.callCaption']()}
                copyLabel={m['site.developers.copy']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <SiteStacks />
      <HomepageSection tone={FEATURE_TONES.GREEN} className="bg-border grid gap-px">
        <SiteIntro
          icon={Flask}
          label={m['site.developers.testLabel']()}
          lead={m['site.developers.testLead']()}
          rest={m['site.developers.testRest']()}
        />
        <div className="bg-border grid gap-px lg:grid-cols-2">
          <SiteFigure
            lead={m['homepage.developers.sandboxLead']()}
            rest={m['homepage.developers.sandboxRest']()}
          >
            <SiteGate className={HOMEPAGE_SANDBOX_SLOT_CLASS}>
              <HOMEPAGE_SANDBOX_FIGURE />
            </SiteGate>
            <MoreLink to={HOMEPAGE_SANDBOX_PATH}>{m['homepage.developers.sandboxLink']()}</MoreLink>
          </SiteFigure>
          <SiteFigure
            lead={m['site.developers.logsLead']()}
            rest={m['site.developers.logsRest']()}
          >
            <SiteLogsEntry />
            <MoreLink to={SITE_DEVELOPERS_LOGS_PATH}>{m['site.developers.logsLink']()}</MoreLink>
          </SiteFigure>
        </div>
      </HomepageSection>
      <SiteBand
        icon={WebhooksLogo}
        label={m['site.developers.eventsLabel']()}
        lead={m['site.developers.eventsLead']()}
        rest={m['site.developers.eventsRest']()}
        facts={SITE_WEBHOOKS_LIMITS}
      >
        <SiteSnippet
          code={DOCS_INDEX.snippets.webhookHandler}
          language={DOCS_TS}
          caption={<CodeFileCaption name={SITE_DEVELOPERS_HOOK_FILE} />}
          copyLabel={m['site.developers.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={RocketLaunch}
          label={m['site.developers.shipLabel']()}
          lead={m['site.developers.shipLead']()}
          rest={m['site.developers.shipRest']()}
        />
        <SiteSteps
          reversed
          steps={SITE_DEVELOPERS_STEPS}
          label={m['site.developers.shipSteps']()}
          tallest={SITE_DEVELOPERS_STEP_IDS.DOMAIN}
          figures={{
            [SITE_DEVELOPERS_STEP_IDS.KEY]: <SiteApiKeysShown />,
            [SITE_DEVELOPERS_STEP_IDS.DOMAIN]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteDomainsRecords />
              </div>
            ),
            [SITE_DEVELOPERS_STEP_IDS.REPEAT]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sdkIdempotent}
                language={DOCS_TS}
                caption={m['site.developers.captionRepeat']()}
                copyLabel={m['site.developers.copy']()}
              />
            ),
            [SITE_DEVELOPERS_STEP_IDS.ERRORS]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.sdkErrors}
                language={DOCS_TS}
                caption={m['site.developers.captionErrors']()}
                copyLabel={m['site.developers.copy']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.NEUTRAL} className="bg-border grid gap-px">
        <SiteIntro
          icon={BookOpenText}
          label={m['site.developers.docsLabel']()}
          lead={m['site.developers.docsLead']()}
          rest={m['site.developers.docsRest']()}
        />
        <SiteSignposts posts={SITE_DEVELOPERS_SIGNPOSTS} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.developers.questionsLead']()}
        rest={m['site.developers.questionsRest']()}
        items={siteDevelopersQuestions()}
      />
    </SitePage>
  )
}
