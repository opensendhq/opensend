import { DashboardAutomationMarkerNode } from '@/components/dashboard/dashboard-automation-marker-node'
import { DashboardAutomationStepNode } from '@/components/dashboard/dashboard-automation-step-node'
import {
  DASHBOARD_EDITOR_EDGE_TYPE,
  DASHBOARD_EDITOR_NODE_KINDS,
} from '@/constants/dashboard-automation-editor'
import { FlowAddEdge } from '@repo/ui/components/flow-add-edge'
import type { EdgeTypes, NodeTypes } from '@xyflow/react'

export const DASHBOARD_EDITOR_NODE_TYPES: NodeTypes = {
  [DASHBOARD_EDITOR_NODE_KINDS.CARD]: DashboardAutomationStepNode,
  [DASHBOARD_EDITOR_NODE_KINDS.MARKER]: DashboardAutomationMarkerNode,
}

export const DASHBOARD_EDITOR_EDGE_TYPES: EdgeTypes = {
  [DASHBOARD_EDITOR_EDGE_TYPE]: FlowAddEdge,
}
