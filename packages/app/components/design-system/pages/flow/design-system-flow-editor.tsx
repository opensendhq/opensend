import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemFlowStage } from '@/components/design-system/pages/flow/design-system-flow-stage'

export function DesignSystemFlowEditor() {
  return (
    <DesignSystemExample
      title="Editor"
      uses={[
        'flow-canvas',
        'flow-palette-item',
        'flow-add-edge',
        'flow-controls',
        'flow-ports',
      ]}
      note="<FlowCanvas nodes edges nodeTypes edgeTypes minimap pageScroll>"
      bodyClassName="block p-0"
    >
      <DesignSystemFlowStage label="Sample automation" />
    </DesignSystemExample>
  )
}
