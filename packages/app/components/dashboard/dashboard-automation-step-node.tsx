import type { DashboardAutomationCardData } from '@/types/interfaces/dashboard-automation-editor'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { FlowNodeCard } from '@repo/ui/components/flow-node-card'
import { FlowPorts } from '@repo/ui/components/flow-ports'
import { Hint } from '@repo/ui/components/hint'
import type { Node, NodeProps } from '@xyflow/react'

export function DashboardAutomationStepNode({
  data,
}: NodeProps<Node<DashboardAutomationCardData>>) {
  const CountIcon = data.countIcon

  return (
    <>
      <FlowPorts target={data.target} source={data.source} />
      <FlowNodeCard
        icon={data.icon}
        title={data.title}
        summary={data.summary}
        tone={data.tone}
        mark={data.mark}
        markLabel={data.markLabel}
        selected={data.selected}
        muted={data.muted}
        label={[data.title, data.summary, data.count > 0 ? data.countLabel : '']
          .filter(Boolean)
          .join('. ')}
        onSelect={data.onSelect}
        trailing={
          data.count > 0 ? (
            <Hint label={data.countLabel}>
              <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-[11px] tabular-nums">
                <CountIcon aria-hidden className="size-3" />
                <AnimatedNumber value={data.count} />
              </span>
            </Hint>
          ) : null
        }
      />
    </>
  )
}
