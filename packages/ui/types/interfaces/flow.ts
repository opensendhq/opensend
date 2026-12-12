import type { Edge, EdgeTypes, Node, NodeTypes, Viewport } from '@xyflow/react'
import type { FlowEdgeTone, FlowNodeMark, FlowNodeTone } from '#ui/types/types/flow'
import type { DragEvent, ReactNode, RefObject } from 'react'
import type { Icon } from '@phosphor-icons/react'

export interface FlowNodeTones {
  NEUTRAL: 'neutral'
  ACCENT: 'accent'
  MESSAGE: 'message'
  TIMING: 'timing'
  LOGIC: 'logic'
  CONTACTS: 'contacts'
  DEVELOPER: 'developer'
  END: 'end'
}

export interface FlowNodeMarks {
  NONE: 'none'
  WARNING: 'warning'
  PROBLEM: 'problem'
}

export interface FlowEdgeTones {
  NEUTRAL: 'neutral'
  YES: 'yes'
  NO: 'no'
}

export interface FlowAddStates {
  IDLE: 'idle'
  TARGET: 'target'
  OVER: 'over'
  BLOCKED: 'blocked'
}

export interface FlowCanvasProps {
  nodes: Node[]
  edges: Edge[]
  nodeTypes: NodeTypes
  edgeTypes: EdgeTypes
  focusId?: string | null
  focusToken?: number
  startId?: string | null
  startToken?: number
  label: string
  minimap?: boolean
  pageScroll?: boolean
  onPaneClick?: () => void
  onNodeClick?: (nodeId: string) => void
  className?: string
  children?: ReactNode
}

export interface FlowPortsProps {
  source?: boolean
  target?: boolean
}

export interface FlowStartView {
  fit: boolean
  viewport: Viewport
}

export interface FlowFocusProps {
  nodes: Node[]
  focusId: string | null
  focusToken: number
}

export interface FlowRestartProps {
  nodes: Node[]
  frame: RefObject<HTMLElement | null>
  startId: string | null
  startToken: number
}

export interface FlowNodeCardProps {
  icon: Icon
  title: ReactNode
  summary?: ReactNode
  tone?: FlowNodeTone
  mark?: FlowNodeMark
  markLabel?: string
  selected?: boolean
  muted?: boolean
  trailing?: ReactNode
  actions?: ReactNode
  label: string
  onSelect?: () => void
  className?: string
}

export interface FlowEndMarkerProps {
  label: string
  className?: string
}

export interface FlowAddEdgeData extends Record<string, unknown> {
  label?: string
  tone?: FlowEdgeTone
  split?: boolean
  locked?: boolean
}

export interface FlowAddEdgeScopeValue {
  addLabel: string
  readOnly: boolean
  dragging: boolean
  accepts: (edgeId: string) => boolean
  menu: (edgeId: string) => ReactNode
  onDrop: (edgeId: string, event: DragEvent<HTMLElement>) => void
}

export interface FlowControlsProps {
  minimap: boolean
  onMinimapChange: (next: boolean) => void
  labels: FlowControlLabels
  expanded?: boolean
  onExpandedChange?: (next: boolean) => void
  className?: string
}

export interface FlowControlLabels {
  zoomIn: string
  zoomOut: string
  fit: string
  showMinimap: string
  hideMinimap: string
  expand?: string
  collapse?: string
}

export interface FlowPaletteItemProps {
  icon: Icon
  label: string
  tone?: FlowNodeTone
  reason?: string | null
  dragFormat: string
  dragValue: string
  onPick: () => void
  onDragChange?: (dragging: boolean) => void
  onDragStart?: (event: DragEvent<HTMLButtonElement>) => void
}
