import { SiteAgentClientFigure } from '@/components/site/pages/site-agent-client-figure'
import { SiteAgentClientInstall } from '@/components/site/pages/site-agent-client-install'
import { SITE_AGENT_WAY_LABELS, SITE_AGENT_WAY_MARKS } from '@/constants/site-agent-clients'
import type { SiteAgentClientWaysProps } from '@/types/interfaces/site-agent-clients'
import { m } from '@repo/messages/paraglide/messages'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useState } from 'react'

export function SiteAgentClientWays({ client, name, setups }: SiteAgentClientWaysProps) {
  const [chosen, setChosen] = useState(setups[0]?.way)
  const setup = setups.find((entry) => entry.way === chosen) ?? setups[0]

  if (!setup) return null

  return (
    <div className="grid min-w-0 gap-3">
      {client.install ? (
        <div className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-3">
          <SiteAgentClientInstall install={client.install} />
          <p className="text-muted-foreground min-w-0 flex-1 basis-56 text-[13.5px] leading-6">
            {client.install.line()}
          </p>
        </div>
      ) : null}
      {setups.length > 1 ? (
        <SegmentedTabs
          size={SEGMENTED_TABS_SIZES.PANEL}
          aria-label={m['site.agentClient.setupWays']()}
          value={setup.way}
          onValueChange={setChosen}
          items={setups.map((entry) => ({
            value: entry.way,
            label: SITE_AGENT_WAY_LABELS[entry.way](),
            icon: SITE_AGENT_WAY_MARKS[entry.way],
          }))}
        />
      ) : null}
      <SiteAgentClientFigure figure={setup} name={name} />
    </div>
  )
}
