import type { DesignSystemFlowCardData } from '@/types/interfaces/design-system-flow'
import { Trash } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { FlowNodeCard } from '@repo/ui/components/flow-node-card'
import { FlowPorts } from '@repo/ui/components/flow-ports'
import { Hint } from '@repo/ui/components/hint'
import { FLOW_NO_PAN_CLASS } from '@repo/ui/constants/flow'
import type { Node, NodeProps } from '@xyflow/react'

export function DesignSystemFlowCardNode({ data }: NodeProps<Node<DesignSystemFlowCardData>>) {
  return (
    <>
      <FlowPorts target={data.target} />
      <FlowNodeCard
        icon={data.icon}
        title={data.title}
        summary={data.summary}
        tone={data.tone}
        selected={data.selected}
        label={`${data.title}: ${data.summary}`}
        onSelect={data.onSelect}
        actions={
          data.removable ? (
            <Hint label="Remove this step">
              <Button
                type="button"
                variant="rowAction"
                size="iconTiny"
                aria-label="Remove this step"
                className={FLOW_NO_PAN_CLASS}
                onClick={data.onRemove}
              >
                <Trash />
              </Button>
            </Hint>
          ) : null
        }
      />
    </>
  )
}
