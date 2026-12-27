import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteApiKeysList } from '@/components/site/pages/site-api-keys-list'
import { SiteApiKeysScopes } from '@/components/site/pages/site-api-keys-scopes'
import { SiteApiKeysShown } from '@/components/site/pages/site-api-keys-shown'
import { SiteApiKeysTools } from '@/components/site/pages/site-api-keys-tools'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_HTTP, DOCS_TS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import {
  SITE_API_KEYS_ACCESS_FACTS,
  SITE_API_KEYS_AGENT_FACTS,
  SITE_API_KEYS_HEADER,
  SITE_API_KEYS_QUESTIONS,
  SITE_API_KEYS_STEP_IDS,
  SITE_API_KEYS_STEPS,
} from '@/constants/site-api-keys'
import {
  SITE_OPERATIONS_SAMPLES_TALL_CLASS,
  SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS,
} from '@/constants/site-operations'
import {
  DOCS_SAMPLE_API_KEYS_CREATE,
  DOCS_SAMPLE_API_KEYS_REMOVE,
} from '@/constants/docs-samples/api-keys.generated'
import { ArrowsClockwise, Robot, ShieldCheck } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteApiKeys() {
  return (
    <SitePage tone={FEATURE_TONES.AMBER}>
      <SiteHero
        lead={m['site.apiKeys.heroLead']()}
        rest={m['site.apiKeys.heroRest']()}
        docs={docsPagePath('authentication')}
        aside={<SiteApiKeysShown />}
      />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ShieldCheck}
          label={m['site.apiKeys.accessLabel']()}
          lead={m['site.apiKeys.accessLead']()}
          rest={m['site.apiKeys.accessRest']()}
        />
        <SiteFigure>
          <SiteApiKeysScopes />
        </SiteFigure>
        <HomepageFactCards facts={SITE_API_KEYS_ACCESS_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsClockwise}
          label={m['site.apiKeys.lifeLabel']()}
          lead={m['site.apiKeys.lifeLead']()}
          rest={m['site.apiKeys.lifeRest']()}
        />
        <SiteSteps
          reversed
          steps={SITE_API_KEYS_STEPS}
          label={m['site.apiKeys.lifeSteps']()}
          figures={{
            [SITE_API_KEYS_STEP_IDS.CREATE]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS}>
                <SiteSamples sample={DOCS_SAMPLE_API_KEYS_CREATE} className={SITE_OPERATIONS_SAMPLES_TALL_CLASS} />
              </div>
            ),
            [SITE_API_KEYS_STEP_IDS.SEND]: (
              <div className={cn(SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS, 'gap-4')}>
                <SiteSnippet
                  code={SITE_API_KEYS_HEADER}
                  language={DOCS_HTTP}
                  caption={m['site.apiKeys.captionHeader']()}
                  copyLabel={m['site.apiKeys.copy']()}
                />
                <SiteSnippet
                  code={DOCS_INDEX.snippets.sdkSetup}
                  language={DOCS_TS}
                  caption={m['site.apiKeys.captionSdk']()}
                  copyLabel={m['site.apiKeys.copy']()}
                />
              </div>
            ),
            [SITE_API_KEYS_STEP_IDS.WATCH]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS}>
                <SiteApiKeysList />
              </div>
            ),
            [SITE_API_KEYS_STEP_IDS.REVOKE]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_TALL_CLASS}>
                <SiteSamples sample={DOCS_SAMPLE_API_KEYS_REMOVE} className={SITE_OPERATIONS_SAMPLES_TALL_CLASS} />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <SiteBand
        tone={FEATURE_TONES.VIOLET}
        icon={Robot}
        label={m['site.apiKeys.agentLabel']()}
        lead={m['site.apiKeys.agentLead']()}
        rest={m['site.apiKeys.agentRest']()}
        facts={SITE_API_KEYS_AGENT_FACTS}
      >
        <SiteApiKeysTools />
      </SiteBand>
      <SiteMethods resources={['api-keys']} />
      <HomepageQuestions
        lead={m['site.apiKeys.questionsLead']()}
        rest={m['site.apiKeys.questionsRest']()}
        items={SITE_API_KEYS_QUESTIONS()}
      />
    </SitePage>
  )
}
