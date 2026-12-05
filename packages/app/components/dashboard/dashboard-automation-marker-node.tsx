import type { DashboardAutomationMarkerData } from '@/types/interfaces/dashboard-automation-editor'
import { FlowEndMarker } from '@repo/ui/components/flow-end-marker'
import { FlowPorts } from '@repo/ui/components/flow-ports'
import type { Node, NodeProps } from '@xyflow/react'

export function DashboardAutomationMarkerNode({
  data,
}: NodeProps<Node<DashboardAutomationMarkerData>>) {
  return (
    <>
      <FlowPorts source={false} />
      <FlowEndMarker label={data.label} className="whitespace-nowrap" />
    </>
  )
}
