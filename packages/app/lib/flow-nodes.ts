import { FLOW_PORT_SIZE } from '@/constants/flow'
import { Position, type NodeHandle } from '@xyflow/react'

export const flowPortHandles = (width: number, height: number): NodeHandle[] => [
  {
    type: 'target',
    position: Position.Top,
    x: (width - FLOW_PORT_SIZE) / 2,
    y: -FLOW_PORT_SIZE / 2,
    width: FLOW_PORT_SIZE,
    height: FLOW_PORT_SIZE,
  },
  {
    type: 'source',
    position: Position.Bottom,
    x: (width - FLOW_PORT_SIZE) / 2,
    y: height - FLOW_PORT_SIZE / 2,
    width: FLOW_PORT_SIZE,
    height: FLOW_PORT_SIZE,
  },
]
