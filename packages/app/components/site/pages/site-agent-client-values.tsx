import { SiteCard } from '@/components/site/site-card'
import {
  SITE_AGENT_ADDRESS,
  SITE_AGENT_BEARER_SAMPLE,
  SITE_AGENT_HEADER,
} from '@/constants/site-agent-clients'
import { PlugsConnected } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PropertyList } from '@repo/ui/components/property-list'

export function SiteAgentClientValues() {
  return (
    <SiteCard icon={PlugsConnected} title={m['site.agentClient.valuesLabel']()}>
      <PropertyList
        columns={1}
        items={[
          {
            id: 'address',
            label: m['site.agentClient.valueAddress'](),
            value: SITE_AGENT_ADDRESS,
            copy: SITE_AGENT_ADDRESS,
            mono: true,
          },
          {
            id: 'header',
            label: m['site.agentClient.valueHeader'](),
            value: SITE_AGENT_HEADER,
            copy: SITE_AGENT_HEADER,
            mono: true,
          },
          {
            id: 'token',
            label: m['site.agentClient.valueToken'](),
            value: SITE_AGENT_BEARER_SAMPLE,
            mono: true,
          },
        ]}
      />
    </SiteCard>
  )
}
