import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_FLOW_DEFAULT_NODE,
  DESIGN_SYSTEM_FLOW_STATE_NODES,
  DESIGN_SYSTEM_FLOW_TONE_NODES,
} from '@/constants/design-system-flow'
import { DotsThree, EnvelopeSimple, Hourglass, Users } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { FlowEndMarker } from '@repo/ui/components/flow-end-marker'
import { FlowNodeCard } from '@repo/ui/components/flow-node-card'
import { FLOW_NODE_TONES } from '@repo/ui/constants/flow'
import { useState } from 'react'

export function DesignSystemFlowNodes() {
  const [selected, setSelected] = useState(DESIGN_SYSTEM_FLOW_DEFAULT_NODE)

  return (
    <DesignSystemExample
      title="Nodes" uses={['flow-node-card', 'flow-end-marker']}
      note="<FlowNodeCard tone mark selected muted trailing actions> <FlowEndMarker label>"
      bodyClassName="grid items-start gap-6"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {DESIGN_SYSTEM_FLOW_TONE_NODES.map((node) => (
          <div key={node.id} className="h-16 min-w-0">
            <FlowNodeCard
              icon={node.icon}
              title={node.title}
              summary={node.summary}
              tone={node.tone}
              selected={selected === node.id}
              label={`${node.title}: ${node.summary}`}
              onSelect={() => setSelected(node.id)}
            />
          </div>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {DESIGN_SYSTEM_FLOW_STATE_NODES.map((node) => (
          <div key={node.id} className="h-16 min-w-0">
            <FlowNodeCard
              icon={node.icon}
              title={node.title}
              summary={node.summary}
              tone={node.tone}
              mark={node.mark}
              markLabel={node.markLabel}
              muted={node.muted}
              label={`${node.title}: ${node.summary}`}
            />
          </div>
        ))}
        <div className="h-16 min-w-0">
          <FlowNodeCard
            icon={Hourglass}
            title="Wait"
            summary="2 days"
            tone={FLOW_NODE_TONES.TIMING}
            label="Wait: 2 days, 128 contacts are waiting here"
            trailing={
              <Badge variant="neutral" className="shrink-0 gap-1">
                <Users aria-hidden />
                128
              </Badge>
            }
          />
        </div>
        <div className="h-16 min-w-0">
          <FlowNodeCard
            icon={EnvelopeSimple}
            title="Send an email"
            summary="Welcome aboard"
            tone={FLOW_NODE_TONES.MESSAGE}
            label="Send an email: Welcome aboard"
            actions={
              <Button type="button" variant="rowAction" size="iconTiny" aria-label="Step actions">
                <DotsThree weight="bold" />
              </Button>
            }
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="h-[26px] w-[72px]">
          <FlowEndMarker label="End" />
        </div>
        <div className="h-[26px] w-28">
          <FlowEndMarker label="Leaves here" />
        </div>
        <div className="h-5 min-w-14">
          <FlowEndMarker label="End" className="gap-1 px-2 text-[11px]" />
        </div>
      </div>
    </DesignSystemExample>
  )
}
