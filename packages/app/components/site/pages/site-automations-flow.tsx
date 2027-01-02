import {
  DASHBOARD_EDITOR_EDGE_TYPES,
  DASHBOARD_EDITOR_NODE_TYPES,
} from '@/constants/dashboard-automation-editor-nodes'
import { SITE_AUTOMATIONS_CANVAS_CLASS } from '@/constants/site-automations'
import { siteAutomationsFlow } from '@/lib/site-automations'
import type { SiteAutomationsFlowProps } from '@/types/interfaces/site-automations'
import { m } from '@repo/messages/paraglide/messages'
import { FlowCanvas } from '@repo/ui/components/flow-canvas'
import { useMemo } from 'react'

export function SiteAutomationsFlow({ starter }: SiteAutomationsFlowProps) {
  const flow = useMemo(() => siteAutomationsFlow(starter), [starter])

  return (
    <div
      role="img"
      aria-label={m['site.automations.flowWindow']({ name: flow.name })}
      className={SITE_AUTOMATIONS_CANVAS_CLASS}
    >
      <div inert data-figure="" className="absolute inset-0 select-none">
        <FlowCanvas
          key={starter}
          nodes={flow.nodes}
          edges={flow.edges}
          nodeTypes={DASHBOARD_EDITOR_NODE_TYPES}
          edgeTypes={DASHBOARD_EDITOR_EDGE_TYPES}
          label={flow.name}
          pageScroll
        />
      </div>
    </div>
  )
}
