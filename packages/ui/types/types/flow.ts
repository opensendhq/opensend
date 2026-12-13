import type {
  FlowAddEdgeData,
  FlowAddStates,
  FlowEdgeTones,
  FlowNodeMarks,
  FlowNodeTones,
} from '#ui/types/interfaces/flow'
import type { Edge, EdgeProps } from '@xyflow/react'

export type FlowNodeTone = FlowNodeTones[keyof FlowNodeTones]

export type FlowNodeMark = FlowNodeMarks[keyof FlowNodeMarks]

export type FlowEdgeTone = FlowEdgeTones[keyof FlowEdgeTones]

export type FlowAddState = FlowAddStates[keyof FlowAddStates]

export type FlowAddEdgeProps = EdgeProps<Edge<FlowAddEdgeData>>

export type FlowEdgeEnds = Pick<FlowAddEdgeProps, 'sourceX' | 'sourceY' | 'targetX' | 'targetY'>
