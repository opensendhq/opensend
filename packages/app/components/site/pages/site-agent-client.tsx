import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAgentClientPrompts } from '@/components/site/pages/site-agent-client-prompts'
import { SiteAgentClientSetup } from '@/components/site/pages/site-agent-client-setup'
import { SiteAgentClientValues } from '@/components/site/pages/site-agent-client-values'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SitePending } from '@/components/site/site-pending'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_AGENT_APP_FACTS,
  SITE_AGENT_CHECKED,
  SITE_AGENT_FACTS,
  SITE_AGENT_STEP_IDS,
  siteAgentClientOf,
  siteAgentControls,
  siteAgentNotes,
  siteAgentQuestions,
  siteAgentSteps,
} from '@/constants/site-agent-clients'
import { dashboardDay } from '@/lib/dashboard-format'
import { SitePageContext } from '@/lib/site-page-context'
import { AppWindow, ArrowSquareOut, ChatCircleText, Info, ShieldCheck } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { use } from 'react'

export function SiteAgentClient() {
  const page = use(SitePageContext)
  const client = siteAgentClientOf(page?.link.id ?? '')
  const name = page?.link.title() ?? ''

  if (!client) return <SitePending />

  return (
    <SitePage tone={FEATURE_TONES.VIOLET}>
      <SiteHero
        lead={m['site.agentClient.heroLead']({ client: name })}
        rest={
          client.builder
            ? m['site.agentClient.heroRestBuilder']({ client: name, product: PRODUCT_NAME })
            : m['site.agentClient.heroRestAgent']({ client: name, product: PRODUCT_NAME })
        }
        docs={docsPagePath('mcp')}
        aside={<SiteAgentClientValues client={client} name={name} mark={page?.link.mark} />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_AGENT_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={BRAND_ICONS.MCP}
          label={m['site.agentClient.setupLabel']()}
          lead={m['site.agentClient.setupLead']()}
          rest={m['site.agentClient.setupRest']({ client: name })}
        />
        <SiteSteps
          steps={siteAgentSteps(client, name)}
          label={m['site.agentClient.setupSteps']()}
          figures={{
            [SITE_AGENT_STEP_IDS.KEY]: <SiteSamples method="apiKeys.create" />,
            [SITE_AGENT_STEP_IDS.SERVER]: <SiteAgentClientSetup client={client} name={name} />,
            [SITE_AGENT_STEP_IDS.ASK]: (
              <SiteSnippet
                code={DOCS_INDEX.snippets.mcpCall}
                language={DOCS_BASH}
                caption={m['site.agentClient.callCaption']({ client: name })}
                copyLabel={m['site.agentClient.copy']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ChatCircleText}
          label={m['site.agentClient.promptsLabel']()}
          lead={m['site.agentClient.promptsLead']({ client: name })}
          rest={m['site.agentClient.promptsRest']({ client: name })}
        />
        <SiteAgentClientPrompts />
      </HomepageSection>
      {client.builder ? (
        <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
          <SiteIntro
            icon={AppWindow}
            label={m['site.agentClient.appLabel']()}
            lead={m['site.agentClient.appLead']()}
            rest={m['site.agentClient.appRest']()}
          />
          <div className={SITE_STEPS_REVERSED_CLASS}>
            <SiteFigure
              lead={m['site.agentClient.appFigureLead']()}
              rest={m['site.agentClient.appFigureRest']()}
            >
              <SiteSamples method="emails.send" />
            </SiteFigure>
            <HomepageFactList facts={SITE_AGENT_APP_FACTS} />
          </div>
        </HomepageSection>
      ) : null}
      <SiteBand
        icon={ShieldCheck}
        label={m['site.agentClient.controlLabel']()}
        lead={m['site.agentClient.controlLead']({ client: name })}
        rest={m['site.agentClient.controlRest']({ client: name })}
        facts={siteAgentControls(name)}
      >
        <SiteSnippet
          code={DOCS_INDEX.snippets.mcpCheck}
          language={DOCS_BASH}
          caption={m['site.agentClient.checkCaption']()}
          copyLabel={m['site.agentClient.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={Info}
          label={m['site.agentClient.notesLabel']()}
          lead={m['site.agentClient.notesLead']({ client: name })}
          rest={m['site.agentClient.notesRest']({
            client: name,
            date: dashboardDay(SITE_AGENT_CHECKED),
          })}
        >
          <Button asChild variant="outline" className="mt-8">
            <a href={client.docs} target="_blank" rel="noreferrer" className="no-underline">
              {m['site.agentClient.notesDocs']({ client: name })}
              <ArrowSquareOut />
            </a>
          </Button>
        </SiteIntro>
        <HomepageFactList facts={siteAgentNotes(client, name)} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.agentClient.questionsLead']()}
        rest={m['site.agentClient.questionsRest']({ client: name })}
        items={siteAgentQuestions(client, name)}
      />
    </SitePage>
  )
}
