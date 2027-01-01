import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteSnippet } from '@/components/site/site-snippet'
import { DOCS_BASH } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { siteAgentCall, siteAgentControls } from '@/constants/site-agent-shared'
import type { SiteAgentClientPartProps } from '@/types/interfaces/site-agent-clients'
import { Key } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function SiteAgentClientKey({ client, name }: SiteAgentClientPartProps) {
  return (
    <HomepageSection className="bg-border grid gap-px">
      <SiteIntro
        icon={Key}
        label={m['site.agentClient.keyLabel']()}
        lead={m['site.agentClient.controlLead']({ client: name })}
        rest={m['site.agentClient.controlRest']({ client: name })}
      />
      <div className={SITE_STEPS_REVERSED_CLASS}>
        <SiteFigure>
          <div className="grid min-w-0 gap-4">
            <SiteSnippet
              code={siteAgentCall(DOCS_INDEX.snippets.mcpCall, client)}
              language={DOCS_BASH}
              caption={m['site.agentClient.callCaption']({ client: name })}
              copyLabel={m['site.agentClient.copy']()}
            />
            <SiteSnippet
              code={siteAgentCall(DOCS_INDEX.snippets.mcpCheck, client)}
              language={DOCS_BASH}
              caption={m['site.agentClient.checkCaption']()}
              copyLabel={m['site.agentClient.copy']()}
            />
          </div>
        </SiteFigure>
        <HomepageFactList facts={siteAgentControls(client, name)} />
      </div>
    </HomepageSection>
  )
}
