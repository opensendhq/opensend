import { SiteAgentClientInstall } from '@/components/site/pages/site-agent-client-install'
import { SiteAgentClientSteps } from '@/components/site/pages/site-agent-client-steps'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SITE_AGENT_WAY_LABELS, SITE_AGENT_WAY_MARKS } from '@/constants/site-agent-clients'
import type { SiteAgentClientPartProps } from '@/types/interfaces/site-agent-clients'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useState } from 'react'

export function SiteAgentClientSetup({ client, name }: SiteAgentClientPartProps) {
  const [chosen, setChosen] = useState(client.setups[0]?.way)
  const setup = client.setups.find((entry) => entry.way === chosen) ?? client.setups[0]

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
      {client.setups.length > 1 ? (
        <SegmentedTabs
          size={SEGMENTED_TABS_SIZES.PANEL}
          aria-label={m['site.agentClient.setupWays']()}
          value={setup.way}
          onValueChange={setChosen}
          items={client.setups.map((entry) => ({
            value: entry.way,
            label: SITE_AGENT_WAY_LABELS[entry.way](),
            icon: SITE_AGENT_WAY_MARKS[entry.way],
          }))}
        />
      ) : null}
      {setup.code ? (
        <SiteSnippet
          code={setup.code}
          language={setup.language}
          caption={
            setup.file ? (
              <CodeFileCaption name={setup.file} />
            ) : (
              SITE_AGENT_WAY_LABELS[setup.way]()
            )
          }
          copyLabel={m['site.agentClient.copy']()}
        />
      ) : null}
      {setup.steps ? (
        <SiteAgentClientSteps
          steps={setup.steps}
          label={m['site.agentClient.stepsLabel']({ client: name })}
        />
      ) : null}
      {setup.note ? (
        <p className="text-muted-foreground text-[13.5px] leading-6">{setup.note()}</p>
      ) : null}
    </div>
  )
}
