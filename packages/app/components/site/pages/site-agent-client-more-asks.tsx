import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { SiteAgentClientAsks } from '@/components/site/pages/site-agent-client-asks'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { siteAgentPrompts } from '@/constants/site-agent-shared'
import type { SiteAgentClientMoreAsksProps } from '@/types/interfaces/site-agent-clients'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteAgentClientMoreAsks({ client, name, own }: SiteAgentClientMoreAsksProps) {
  return (
    <div className="bg-background">
      <HomepageHeading
        lead={m['site.agentClient.promptsLead']({ client: name })}
        rest={m['site.agentClient.promptsRest']()}
        className={cn(HOMEPAGE_INSET_CLASS, 'pt-12 lg:pt-16')}
      />
      <SiteAgentClientAsks items={siteAgentPrompts(client, own)} />
    </div>
  )
}
