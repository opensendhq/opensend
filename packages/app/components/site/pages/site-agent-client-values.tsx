import { SiteRowsCard } from '@/components/site/site-rows-card'
import { DOCS_LINKS } from '@/constants/docs-nav'
import {
  SITE_AGENT_PASSES,
  SITE_AGENT_VALUE_IDS,
  siteAgentSignsIn,
  siteAgentValues,
} from '@/constants/site-agent-clients'
import type { SiteAgentClientValuesProps } from '@/types/interfaces/site-agent-clients'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { Link } from 'react-router'

export function SiteAgentClientValues({ client, name, icon, mark }: SiteAgentClientValuesProps) {
  const items = siteAgentValues(client).map((item) =>
    item.id === SITE_AGENT_VALUE_IDS.KEY
      ? {
          ...item,
          action: (
            <Button asChild size="sm" variant="outline">
              <Link to={DOCS_LINKS.dashboardKeys} className="no-underline">
                {m['site.agentClient.valuesMakeKey']()}
              </Link>
            </Button>
          ),
        }
      : item,
  )

  return (
    <SiteRowsCard
      icon={icon}
      brand={mark}
      title={m['site.agentClient.valuesLabel']()}
      line={m['site.agentClient.valuesLine']({ client: name })}
      items={items}
    >
      {siteAgentSignsIn(client) ? (
        m['site.agentClient.valuesSignIn']()
      ) : client.pass === SITE_AGENT_PASSES.KEY ? (
        m['site.agentClient.valuesKeyAlone']()
      ) : (
        <div className="flex grow flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span>{m['site.agentClient.valuesKeyHole']()}</span>
          <MoreLink to={DOCS_LINKS.dashboardKeys} className="text-foreground text-[13px]">
            {m['site.agentClient.valuesMakeKey']()}
          </MoreLink>
        </div>
      )}
    </SiteRowsCard>
  )
}
