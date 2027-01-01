import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteAgentClientActions } from '@/components/site/pages/site-agent-client-actions'
import { SiteAgentClientAsks } from '@/components/site/pages/site-agent-client-asks'
import { SiteAgentClientFigure } from '@/components/site/pages/site-agent-client-figure'
import { SiteAgentClientKey } from '@/components/site/pages/site-agent-client-key'
import { SiteAgentClientMoreAsks } from '@/components/site/pages/site-agent-client-more-asks'
import { SiteAgentClientSignIn } from '@/components/site/pages/site-agent-client-sign-in'
import { SiteAgentClientValues } from '@/components/site/pages/site-agent-client-values'
import { SiteAgentClientWays } from '@/components/site/pages/site-agent-client-ways'
import { SiteBand } from '@/components/site/site-band'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSteps } from '@/components/site/site-steps'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_SAMPLE_API_KEYS_CREATE } from '@/constants/docs-samples/api-keys.generated'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_AGENT_APP_FACTS,
  siteAgentQuestions,
  siteAgentSteps,
} from '@/constants/site-agent-shared'
import { SITE_AGENT_CHECKED, SITE_AGENT_STEP_IDS } from '@/constants/site-agent-clients'
import { dashboardDay } from '@/lib/dashboard-format'
import { SitePageContext } from '@/lib/site-page-context'
import type { SiteAgentClientPageProps } from '@/types/interfaces/site-agent-clients'
import { ChatCircleText, Robot, ShieldCheck, Warning } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { use } from 'react'

export function SiteAgentClientPage({ client, name, guide }: SiteAgentClientPageProps) {
  const page = use(SitePageContext)
  const icon = page?.link.icon ?? Robot
  const mark = page?.link.mark
  const extra = guide.extra
  const first = guide.prompts.items[0]

  return (
    <SitePage tone={FEATURE_TONES.VIOLET}>
      <SiteHero
        lead={guide.hero.lead()}
        rest={guide.hero.rest()}
        docs={docsPagePath('mcp')}
        actions={client.install ? <SiteAgentClientActions install={client.install} /> : undefined}
        tag={{ icon, brand: mark, label: name }}
        aside={<SiteAgentClientValues client={client} name={name} icon={icon} mark={mark} />}
      />
      <HomepageSection>
        <HomepageFacts facts={guide.facts} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={BRAND_ICONS.MCP}
          label={m['site.agentClient.setupLabel']()}
          lead={guide.setup.lead()}
          rest={guide.setup.rest()}
        />
        <SiteSteps
          steps={siteAgentSteps(client, name, guide.steps)}
          label={m['site.agentClient.setupSteps']()}
          figures={{
            [SITE_AGENT_STEP_IDS.KEY]: <SiteSamples sample={DOCS_SAMPLE_API_KEYS_CREATE} />,
            [SITE_AGENT_STEP_IDS.SERVER]: (
              <SiteAgentClientWays client={client} name={name} setups={guide.setups} />
            ),
            [SITE_AGENT_STEP_IDS.SIGN_IN]: <SiteAgentClientSignIn client={client} name={name} />,
            [SITE_AGENT_STEP_IDS.CHECK]: guide.check ? (
              <SiteAgentClientFigure figure={guide.check} name={name} />
            ) : null,
            [SITE_AGENT_STEP_IDS.ASK]: first ? (
              <SiteAgentClientFigure figure={{ prompt: first.prompt, note: first.line }} name={name} />
            ) : null,
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ShieldCheck}
          label={m['site.agentClient.controlLabel']()}
          lead={guide.control.lead()}
          rest={guide.control.rest()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <SiteAgentClientFigure figure={guide.control.figure} name={name} />
          </SiteFigure>
          <HomepageFactList facts={guide.control.facts} />
        </div>
      </HomepageSection>
      <SiteAgentClientKey client={client} name={name} />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ChatCircleText}
          label={m['site.agentClient.promptsLabel']()}
          lead={guide.prompts.lead()}
          rest={guide.prompts.rest()}
        />
        <SiteAgentClientAsks items={guide.prompts.items} />
        <SiteAgentClientMoreAsks client={client} name={name} own={guide.prompts.items} />
      </HomepageSection>
      {extra ? (
        <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
          <SiteIntro
            icon={extra.icon}
            label={extra.label()}
            lead={extra.lead()}
            rest={extra.rest()}
          />
          {extra.prompt ? (
            <div className={SITE_STEPS_REVERSED_CLASS}>
              <SiteFigure>
                <SiteAgentClientFigure figure={{ prompt: extra.prompt }} name={name} />
              </SiteFigure>
              <HomepageFactList facts={extra.facts} />
            </div>
          ) : (
            <HomepageFacts facts={extra.facts} />
          )}
          {client.builder ? (
            <div className={SITE_STEPS_REVERSED_CLASS}>
              <SiteFigure
                lead={m['site.agentClient.appFigureLead']()}
                rest={m['site.agentClient.appFigureRest']()}
              >
                <SiteSamples sample={DOCS_SAMPLE_EMAILS_SEND} />
              </SiteFigure>
              <HomepageFactList facts={SITE_AGENT_APP_FACTS} />
            </div>
          ) : null}
        </HomepageSection>
      ) : null}
      <SiteBand
        icon={Warning}
        label={m['site.agentClient.troubleLabel']()}
        lead={guide.trouble.lead()}
        rest={guide.trouble.rest()}
        facts={guide.trouble.facts}
      >
        <SiteAgentClientFigure figure={guide.trouble.figure} name={name} />
      </SiteBand>
      <HomepageQuestions
        lead={m['site.agentClient.questionsLead']()}
        rest={m['site.agentClient.questionsRest']({ client: name })}
        items={siteAgentQuestions(client, name, guide)}
      />
      <SiteEndStrip
        line={m['site.agentClient.endLine']({
          client: name,
          date: dashboardDay(SITE_AGENT_CHECKED),
        })}
      >
        <MoreLink to={client.docs} external>
          {m['site.agentClient.notesDocs']({ client: name })}
        </MoreLink>
        <MoreLink to={docsPagePath('mcp')}>{m['site.agentClient.endGuide']()}</MoreLink>
        <MoreLink to={APP_PATHS.AGENTS}>{m['site.agentClient.endAll']()}</MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
