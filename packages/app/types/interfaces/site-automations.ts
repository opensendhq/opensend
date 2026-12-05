import type { DashboardAutomationStarterId } from '@/types/types/dashboard-automations'
import type { FlowAddEdgeData } from '@repo/ui/types/interfaces/flow'
import type { Edge, Node } from '@xyflow/react'

export interface SiteAutomationsStartSteps {
  EVENT: 'event'
  PAYMENT: 'payment'
  ENROL: 'enrol'
}

export interface SiteAutomationsGraph {
  name: string
  nodes: Node[]
  edges: Edge<FlowAddEdgeData>[]
}

export interface SiteAutomationsFlowProps {
  starter: DashboardAutomationStarterId
}
