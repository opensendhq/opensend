import type { Icon } from '@phosphor-icons/react'
import type { FlowNodeMark, FlowNodeTone } from '@repo/ui/types/types/flow'

export interface DesignSystemFlowKinds {
  EMAIL: 'email'
  WAIT: 'wait'
  TAG: 'tag'
  WEBHOOK: 'webhook'
  BRANCH: 'branch'
}

export interface DesignSystemFlowNodeKinds {
  CARD: 'card'
  END: 'end'
}

export interface DesignSystemFlowLaneIds {
  MAIN: 'main'
  YES: 'yes'
  NO: 'no'
}

export interface DesignSystemFlowLook {
  icon: Icon
  label: string
  summary: string
  tone: FlowNodeTone
}

export interface DesignSystemFlowStep {
  id: string
  kind: DesignSystemFlowKinds[keyof DesignSystemFlowKinds]
  summary?: string
}

export interface DesignSystemFlowLanes {
  main: DesignSystemFlowStep[]
  yes: DesignSystemFlowStep[]
  no: DesignSystemFlowStep[]
}

export interface DesignSystemFlowStageProps {
  initialLanes?: DesignSystemFlowLanes
  limit?: number
  triggerSummary?: string
  branchSummary?: string
  label: string
  className?: string
  onLanesChange?: (lanes: DesignSystemFlowLanes) => void
}

export interface DesignSystemFlowAnchor {
  lane: keyof DesignSystemFlowLanes
  index: number
}

export interface DesignSystemFlowCardData extends Record<string, unknown> {
  icon: Icon
  title: string
  summary: string
  tone: FlowNodeTone
  selected: boolean
  target: boolean
  removable: boolean
  onSelect: () => void
  onRemove: () => void
}

export interface DesignSystemFlowSampleNode {
  id: string
  icon: Icon
  title: string
  summary: string
  tone: FlowNodeTone
  mark?: FlowNodeMark
  markLabel?: string
  muted?: boolean
}
