import type { FlowPortsProps } from '#ui/types/interfaces/flow'
import { FLOW_PORT_CLASS } from '#ui/constants/flow'
import { Handle, Position } from '@xyflow/react'

export function FlowPorts({ source = true, target = true }: FlowPortsProps) {
  return (
    <>
      {target && (
        <Handle
          type="target"
          position={Position.Top}
          isConnectable={false}
          className={FLOW_PORT_CLASS}
        />
      )}
      {source && (
        <Handle
          type="source"
          position={Position.Bottom}
          isConnectable={false}
          className={FLOW_PORT_CLASS}
        />
      )}
    </>
  )
}
