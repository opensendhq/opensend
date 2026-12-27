import { HomepageAskPreview } from '@/components/homepage/homepage-ask-preview'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAgentsClients } from '@/components/site/pages/site-agents-clients'
import { SiteAgentsSending } from '@/components/site/pages/site-agents-sending'
import { SiteBand } from '@/components/site/site-band'
import { SiteBuiltFor } from '@/components/site/site-built-for'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH, DOCS_JSON } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_AGENT_FACTS } from '@/constants/homepage'
import {
  SITE_AGENT_CALL_STEP_IDS,
  SITE_AGENT_FACTS,
  SITE_AGENT_FILE_MCP,
  SITE_AGENT_HTTP_ENTRY,
  SITE_AGENT_ADDRESS,
  SITE_AGENTS_CALL_STEPS,
  SITE_AGENTS_CONTROLS,
  siteAgentsQuestions,
} from '@/constants/site-agent-clients'
import { SITE_ASK_PATH } from '@/constants/site-ask'
import { SITE_BUILT_FOR_IDS } from '@/constants/site-built-for'
import { DOCS_SAMPLE_DOMAINS_LIST } from '@/constants/docs-samples/domains.generated'
import {
  ArrowRight,
  ArrowsLeftRight,
  Robot,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { Link } from 'react-router'

export function SiteAgents() {
  return (
    <SitePage tone={FEATURE_TONES.VIOLET}>
      <SiteHero
        lead={m['site.agents.heroLead']()}
        rest={m['site.agents.heroRest']({ product: PRODUCT_NAME, address: SITE_AGENT_ADDRESS })}
        docs={docsPagePath('mcp')}
        aside={
          <SiteSnippet
            code={SITE_AGENT_HTTP_ENTRY}
            language={DOCS_JSON}
            caption={<CodeFileCaption name={SITE_AGENT_FILE_MCP} />}
            copyLabel={m['site.agents.copy']()}
          />
        }
      />
      <SiteBuiltFor current={SITE_BUILT_FOR_IDS.AGENTS} />
      <HomepageSection>
        <HomepageFacts facts={SITE_AGENT_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Robot}
          label={m['site.agents.clientsLabel']()}
          lead={m['site.agents.clientsLead']()}
          rest={m['site.agents.clientsRest']()}
        />
        <SiteAgentsClients />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.agents.callLabel']()}
          lead={m['site.agents.callLead']()}
          rest={m['site.agents.callRest']()}
        />
        <SiteSteps
          steps={SITE_AGENTS_CALL_STEPS}
          label={m['site.agents.callSteps']()}
          tallest={SITE_AGENT_CALL_STEP_IDS.ANSWER}
          figures={{
            [SITE_AGENT_CALL_STEP_IDS.CALL]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.mcpCall}
                language={DOCS_BASH}
                caption={m['site.agents.callCaption']()}
                copyLabel={m['site.agents.copy']()}
              />
            ),
            [SITE_AGENT_CALL_STEP_IDS.CHECK]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.mcpCheck}
                language={DOCS_BASH}
                caption={m['site.agents.checkCaption']()}
                copyLabel={m['site.agents.copy']()}
              />
            ),
            [SITE_AGENT_CALL_STEP_IDS.ANSWER]: <SiteSamples sample={DOCS_SAMPLE_DOMAINS_LIST} />,
          }}
        />
      </HomepageSection>
      <SiteBand
        icon={ShieldCheck}
        label={m['site.agents.controlLabel']()}
        lead={m['site.agents.controlLead']()}
        rest={m['site.agents.controlRest']()}
        facts={SITE_AGENTS_CONTROLS}
      >
        <SiteAgentsSending />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Sparkle}
          label={m['site.agents.assistantLabel']()}
          lead={m['site.agents.assistantLead']()}
          rest={m['site.agents.assistantRest']()}
        >
          <Button asChild variant="outline" className="mt-8">
            <Link to={SITE_ASK_PATH} className="group no-underline">
              {m['site.agents.assistantLink']()}
              <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </SiteIntro>
        <div className="bg-border grid gap-px lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <SiteFigure
            lead={m['homepage.agents.runLead']()}
            rest={m['homepage.agents.runRest']()}
          >
            <HomepageAskPreview />
          </SiteFigure>
          <HomepageFactList facts={HOMEPAGE_AGENT_FACTS} />
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.agents.questionsLead']()}
        rest={m['site.agents.questionsRest']()}
        items={siteAgentsQuestions()}
      />
    </SitePage>
  )
}
