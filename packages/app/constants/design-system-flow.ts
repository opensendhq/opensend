import { DesignSystemFlowCardNode } from '@/components/design-system/pages/flow/design-system-flow-card-node'
import { DesignSystemFlowEndNode } from '@/components/design-system/pages/flow/design-system-flow-end-node'
import type {
  DesignSystemFlowKinds,
  DesignSystemFlowLaneIds,
  DesignSystemFlowLanes,
  DesignSystemFlowLook,
  DesignSystemFlowNodeKinds,
  DesignSystemFlowSampleNode,
} from '@/types/interfaces/design-system-flow'
import {
  EnvelopeSimple,
  GitBranch,
  Hourglass,
  Lightning,
  NotePencil,
  SignOut,
  Tag,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { FlowAddEdge } from '@repo/ui/components/flow-add-edge'
import { FLOW_NODE_MARKS, FLOW_NODE_TONES } from '@repo/ui/constants/flow'
import type { FlowControlLabels } from '@repo/ui/types/interfaces/flow'
import type { EdgeTypes, NodeTypes } from '@xyflow/react'

export const DESIGN_SYSTEM_FLOW_KINDS: DesignSystemFlowKinds = {
  EMAIL: 'email',
  WAIT: 'wait',
  TAG: 'tag',
  WEBHOOK: 'webhook',
  BRANCH: 'branch',
}

export const DESIGN_SYSTEM_FLOW_NODE_KINDS: DesignSystemFlowNodeKinds = {
  CARD: 'card',
  END: 'end',
}

export const DESIGN_SYSTEM_FLOW_LANE_IDS: DesignSystemFlowLaneIds = {
  MAIN: 'main',
  YES: 'yes',
  NO: 'no',
}

export const DESIGN_SYSTEM_FLOW_LANE_ORDER: (keyof DesignSystemFlowLanes)[] = [
  DESIGN_SYSTEM_FLOW_LANE_IDS.MAIN,
  DESIGN_SYSTEM_FLOW_LANE_IDS.YES,
  DESIGN_SYSTEM_FLOW_LANE_IDS.NO,
]

export const DESIGN_SYSTEM_FLOW_NODE_TYPES: NodeTypes = {
  [DESIGN_SYSTEM_FLOW_NODE_KINDS.CARD]: DesignSystemFlowCardNode,
  [DESIGN_SYSTEM_FLOW_NODE_KINDS.END]: DesignSystemFlowEndNode,
}

export const DESIGN_SYSTEM_FLOW_EDGE_TYPE: string = 'add'

export const DESIGN_SYSTEM_FLOW_EDGE_TYPES: EdgeTypes = {
  [DESIGN_SYSTEM_FLOW_EDGE_TYPE]: FlowAddEdge,
}

export const DESIGN_SYSTEM_FLOW_TRIGGER_ID: string = 'trigger'

export const DESIGN_SYSTEM_FLOW_BRANCH_ID: string = 'branch'

export const DESIGN_SYSTEM_FLOW_END_PREFIX: string = 'end-'

export const DESIGN_SYSTEM_FLOW_DRAG_FORMAT: string = 'application/x-design-system-flow-step'

export const DESIGN_SYSTEM_FLOW_LANE_LIMIT: number = 3

export const DESIGN_SYSTEM_FLOW_BRANCH_REASON: string = 'This flow already has its one branch.'

export const DESIGN_SYSTEM_FLOW_LANE_REASON: string = 'This path is full. Remove a step first.'

export const DESIGN_SYSTEM_FLOW_FULL_REASON: string = 'Every path is full. Remove a step first.'

export const DESIGN_SYSTEM_FLOW_STAGE_CLASS: string =
  'grid h-[620px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-b-[calc(var(--surface-radius)-1px)] md:grid-cols-[236px_minmax(0,1fr)] md:grid-rows-1'

export const DESIGN_SYSTEM_FLOW_CONTROL_LABELS: FlowControlLabels = {
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit the flow to the canvas',
  showMinimap: 'Show the minimap',
  hideMinimap: 'Hide the minimap',
  expand: 'Fill the window',
  collapse: 'Back to the page',
}

export const DESIGN_SYSTEM_FLOW_TRIGGER: DesignSystemFlowLook = {
  icon: Lightning,
  label: 'Trigger',
  summary: 'A contact signs up',
  tone: FLOW_NODE_TONES.ACCENT,
}

export const DESIGN_SYSTEM_FLOW_LOOKS: Record<
  DesignSystemFlowKinds[keyof DesignSystemFlowKinds],
  DesignSystemFlowLook
> = {
  [DESIGN_SYSTEM_FLOW_KINDS.EMAIL]: {
    icon: EnvelopeSimple,
    label: 'Send an email',
    summary: 'No template picked yet',
    tone: FLOW_NODE_TONES.MESSAGE,
  },
  [DESIGN_SYSTEM_FLOW_KINDS.WAIT]: {
    icon: Hourglass,
    label: 'Wait',
    summary: '1 day',
    tone: FLOW_NODE_TONES.TIMING,
  },
  [DESIGN_SYSTEM_FLOW_KINDS.TAG]: {
    icon: Tag,
    label: 'Add a tag',
    summary: 'onboarded',
    tone: FLOW_NODE_TONES.CONTACTS,
  },
  [DESIGN_SYSTEM_FLOW_KINDS.WEBHOOK]: {
    icon: WebhooksLogo,
    label: 'Call a webhook',
    summary: 'POST to hooks.example.com',
    tone: FLOW_NODE_TONES.DEVELOPER,
  },
  [DESIGN_SYSTEM_FLOW_KINDS.BRANCH]: {
    icon: GitBranch,
    label: 'Branch',
    summary: 'Opened the welcome email',
    tone: FLOW_NODE_TONES.LOGIC,
  },
}

export const DESIGN_SYSTEM_FLOW_PALETTE: DesignSystemFlowKinds[keyof DesignSystemFlowKinds][] = [
  DESIGN_SYSTEM_FLOW_KINDS.EMAIL,
  DESIGN_SYSTEM_FLOW_KINDS.WAIT,
  DESIGN_SYSTEM_FLOW_KINDS.TAG,
  DESIGN_SYSTEM_FLOW_KINDS.WEBHOOK,
  DESIGN_SYSTEM_FLOW_KINDS.BRANCH,
]

export const DESIGN_SYSTEM_FLOW_INITIAL_LANES: DesignSystemFlowLanes = {
  main: [{ id: 'welcome', kind: DESIGN_SYSTEM_FLOW_KINDS.EMAIL, summary: 'Welcome aboard' }],
  yes: [],
  no: [{ id: 'reminder', kind: DESIGN_SYSTEM_FLOW_KINDS.EMAIL, summary: 'A short reminder' }],
}

export const DESIGN_SYSTEM_FLOW_TONE_NODES: DesignSystemFlowSampleNode[] = [
  {
    id: 'accent',
    icon: Lightning,
    title: 'Trigger',
    summary: 'accent',
    tone: FLOW_NODE_TONES.ACCENT,
  },
  {
    id: 'message',
    icon: EnvelopeSimple,
    title: 'Send an email',
    summary: 'message',
    tone: FLOW_NODE_TONES.MESSAGE,
  },
  { id: 'timing', icon: Hourglass, title: 'Wait', summary: 'timing', tone: FLOW_NODE_TONES.TIMING },
  { id: 'logic', icon: GitBranch, title: 'Branch', summary: 'logic', tone: FLOW_NODE_TONES.LOGIC },
  {
    id: 'contacts',
    icon: Tag,
    title: 'Add a tag',
    summary: 'contacts',
    tone: FLOW_NODE_TONES.CONTACTS,
  },
  {
    id: 'developer',
    icon: WebhooksLogo,
    title: 'Call a webhook',
    summary: 'developer',
    tone: FLOW_NODE_TONES.DEVELOPER,
  },
  { id: 'end', icon: SignOut, title: 'Leave the flow', summary: 'end', tone: FLOW_NODE_TONES.END },
  {
    id: 'neutral',
    icon: NotePencil,
    title: 'Leave a note',
    summary: 'neutral',
    tone: FLOW_NODE_TONES.NEUTRAL,
  },
]

export const DESIGN_SYSTEM_FLOW_STATE_NODES: DesignSystemFlowSampleNode[] = [
  {
    id: 'warning',
    icon: EnvelopeSimple,
    title: 'Send an email',
    summary: 'No subject yet',
    tone: FLOW_NODE_TONES.MESSAGE,
    mark: FLOW_NODE_MARKS.WARNING,
    markLabel: 'This email has no subject yet.',
  },
  {
    id: 'problem',
    icon: WebhooksLogo,
    title: 'Call a webhook',
    summary: 'No address set',
    tone: FLOW_NODE_TONES.DEVELOPER,
    mark: FLOW_NODE_MARKS.PROBLEM,
    markLabel: 'Add the address before you publish.',
  },
  {
    id: 'muted',
    icon: Hourglass,
    title: 'Wait',
    summary: 'Skipped while the flow is paused',
    tone: FLOW_NODE_TONES.TIMING,
    muted: true,
  },
]

export const DESIGN_SYSTEM_FLOW_DEFAULT_NODE: string = 'message'
