import { FlowEndMarker } from '@repo/ui/components/flow-end-marker'
import { FlowPorts } from '@repo/ui/components/flow-ports'

export function DesignSystemFlowEndNode() {
  return (
    <>
      <FlowPorts source={false} />
      <FlowEndMarker label="End" />
    </>
  )
}
