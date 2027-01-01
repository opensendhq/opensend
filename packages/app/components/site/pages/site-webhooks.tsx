import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import {
  SITE_WEBHOOKS_BODY,
  SITE_WEBHOOKS_ENDPOINT,
  SITE_WEBHOOKS_HEADERS,
  SITE_WEBHOOKS_LIMITS,
  SITE_WEBHOOKS_QUESTIONS,
  SITE_WEBHOOKS_RETRY_FACTS,
  SITE_WEBHOOKS_SIGNATURE_FACTS,
  SITE_WEBHOOKS_TIMEOUT_SECONDS,
  SITE_WEBHOOKS_TRIES,
  siteWebhooksWaits,
} from '@/constants/site-webhooks'
import { AppWindow, ArrowsClockwise, Lightning, Signature } from '@phosphor-icons/react'
import { DOCS_SAMPLE_WEBHOOKS_TEST } from '@/constants/docs-samples/webhooks.generated'
import { SiteWebhooksAttempts } from '@/components/site/pages/site-webhooks-attempts'
import { SiteWebhooksConsole } from '@/components/site/pages/site-webhooks-console'
import { SiteWebhooksEvents } from '@/components/site/pages/site-webhooks-events'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { MoreLink } from '@repo/ui/components/more-link'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteMethods } from '@/components/site/site-methods'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { MethodTag } from '@repo/ui/components/method-tag'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteIntro } from '@/components/site/site-intro'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { SitePage } from '@/components/site/site-page'
import { SiteHero } from '@/components/site/site-hero'
import { SiteBand } from '@/components/site/site-band'
import { m } from '@repo/messages/paraglide/messages'
import { docsPagePath } from '@/constants/docs-nav'
import { cn } from '@repo/ui/lib/utils'

export function SiteWebhooks() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.webhooks.heroLead']()}
        rest={m['site.webhooks.heroRest']()}
        docs={docsPagePath('webhooks')}
        aside={<SiteWebhooksAttempts />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_WEBHOOKS_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Lightning}
          label={m['site.webhooks.eventsLabel']()}
          lead={m['site.webhooks.eventsLead']()}
          rest={m['site.webhooks.eventsRest']()}
        />
        <SiteWebhooksEvents />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Signature}
          label={m['site.webhooks.requestLabel']()}
          lead={m['site.webhooks.requestLead']()}
          rest={m['site.webhooks.requestRest']()}
        />
        <SiteFigure
          lead={m['site.webhooks.requestFigureLead']()}
          rest={m['site.webhooks.requestFigureRest']()}
        >
          <SiteSnippet
            code={SITE_WEBHOOKS_HEADERS}
            language={CODE_LANGUAGES.HTTP}
            caption={
              <span className="inline-flex min-w-0 items-center gap-2 align-middle font-mono">
                <MethodTag method={HTTP_METHODS.POST} size="bar" />
                <span className="truncate">{SITE_WEBHOOKS_ENDPOINT}</span>
              </span>
            }
            copyLabel={m['site.webhooks.copy']()}
          />
          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <SiteSnippet
              code={SITE_WEBHOOKS_BODY}
              language={CODE_LANGUAGES.JSON}
              caption={m['site.webhooks.captionBody']()}
              copyLabel={m['site.webhooks.copy']()}
            />
            <SiteSnippet
              code={DOCS_INDEX.snippets.webhookHandler}
              language={CODE_LANGUAGES.TS}
              caption={m['site.webhooks.captionHandler']()}
              copyLabel={m['site.webhooks.copy']()}
            />
          </div>
        </SiteFigure>
        <HomepageFactCards facts={SITE_WEBHOOKS_SIGNATURE_FACTS} />
      </HomepageSection>
      <SiteBand
        icon={ArrowsClockwise}
        label={m['site.webhooks.retryLabel']()}
        lead={m['site.webhooks.retryLead']()}
        rest={m['site.webhooks.retryRest']({
          seconds: SITE_WEBHOOKS_TIMEOUT_SECONDS,
          waits: siteWebhooksWaits(),
          tries: SITE_WEBHOOKS_TRIES,
        })}
        facts={SITE_WEBHOOKS_RETRY_FACTS}
      >
        <SiteSamples sample={DOCS_SAMPLE_WEBHOOKS_TEST} className="text-foreground" />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={AppWindow}
          label={m['site.webhooks.consoleLabel']()}
          lead={m['site.webhooks.consoleLead']()}
          rest={m['site.webhooks.consoleRest']()}
        />
        <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background pt-10 lg:pt-12')}>
          <SiteWebhooksConsole />
        </div>
      </HomepageSection>
      <SiteMethods resources={['webhooks']} />
      <HomepageQuestions
        lead={m['site.webhooks.questionsLead']()}
        rest={m['site.webhooks.questionsRest']()}
        items={SITE_WEBHOOKS_QUESTIONS()}
      />
      <SiteEndStrip line={m['site.tools.strips.signatures']()}>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.WEBHOOK_SIGNATURE_CHECKER)}>
          {m['site.tools.webhookSignatureChecker.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
