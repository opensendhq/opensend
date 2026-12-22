import {
  DASHBOARD_EDITOR_EDGE_TYPE,
  DASHBOARD_EDITOR_NODE_KINDS,
  DASHBOARD_EDITOR_STEP_LOOKS,
  DASHBOARD_EDITOR_TRIGGER_ID,
  DASHBOARD_EDITOR_TRIGGER_TITLE,
} from '@/constants/dashboard-automation-editor'
import { dashboardAutomationStarter } from '@/constants/dashboard-automation-starters'
import { docsMethodNamed } from '@/constants/docs-examples'
import { SITE_AUTOMATIONS_RUN_METHOD } from '@/constants/site-automations'
import {
  automationStepText,
  editorEdgeData,
  editorIsLast,
  editorStepTitle,
} from '@/lib/dashboard-automation-editor'
import { editorGraphOf } from '@/lib/dashboard-automation-editor-graph'
import { automationTriggerText } from '@/lib/dashboard-automation-text'
import { flowPortHandles } from '@/lib/flow-nodes'
import type {
  DashboardAutomationCardData,
  DashboardAutomationMarkerData,
  DashboardEditorNames,
} from '@/types/interfaces/dashboard-automation-editor'
import type { SiteAutomationsGraph } from '@/types/interfaces/site-automations'
import type {
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
  DashboardApiRun,
} from '@/types/types/dashboard-api'
import type { DashboardAutomationStarterId } from '@/types/types/dashboard-automations'
import { Lightning, PaperPlaneTilt } from '@phosphor-icons/react'
import { FLOW_NODE_MARKS, FLOW_NODE_TONES } from '@repo/ui/constants/flow'

const idle = (): void => undefined

export const siteAutomationsFlow = (id: DashboardAutomationStarterId): SiteAutomationsGraph => {
  const starter = dashboardAutomationStarter(id)
  const steps = (starter.draft.steps ?? []) as DashboardApiAutomationStep[]
  const trigger = starter.draft.trigger as DashboardApiAutomationTrigger | undefined
  const graph = editorGraphOf(steps)
  const byId = new Map(steps.map((step) => [step.id, step]))
  const names: DashboardEditorNames = {
    audiences: {},
    templates: {},
    webhooks: {},
    steps: Object.fromEntries(steps.map((step) => [step.id, editorStepTitle(step)])),
  }

  return {
    name: starter.label,
    nodes: graph.layout.nodes.map((node) => {
      const frame = {
        id: node.id,
        position: { x: node.x, y: node.y },
        width: node.width,
        height: node.height,
        measured: { width: node.width, height: node.height },
        handles: flowPortHandles(node.width, node.height),
      }
      const marker = graph.markers.get(node.id)
      if (marker !== undefined) {
        const data: DashboardAutomationMarkerData = { label: marker }
        return { ...frame, type: DASHBOARD_EDITOR_NODE_KINDS.MARKER, data }
      }
      const step = byId.get(node.id)
      const data: DashboardAutomationCardData = {
        icon: step ? DASHBOARD_EDITOR_STEP_LOOKS[step.kind].icon : Lightning,
        title: step ? editorStepTitle(step) : DASHBOARD_EDITOR_TRIGGER_TITLE(),
        summary: step
          ? automationStepText(step, names)
          : trigger
            ? automationTriggerText(trigger)
            : '',
        tone: step ? DASHBOARD_EDITOR_STEP_LOOKS[step.kind].tone : FLOW_NODE_TONES.ACCENT,
        selected: false,
        muted: false,
        target: node.id !== DASHBOARD_EDITOR_TRIGGER_ID,
        source: step ? !editorIsLast(step.kind) : true,
        mark: FLOW_NODE_MARKS.NONE,
        markLabel: '',
        count: 0,
        countIcon: PaperPlaneTilt,
        countLabel: '',
        onSelect: idle,
      }
      return { ...frame, type: DASHBOARD_EDITOR_NODE_KINDS.CARD, data }
    }),
    edges: graph.layout.edges.map((edge) => {
      const anchor = graph.anchors.get(edge.id)
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: DASHBOARD_EDITOR_EDGE_TYPE,
        data: {
          ...editorEdgeData(anchor ? byId.get(anchor.from) : undefined, anchor?.slot),
          split: edge.split,
        },
      }
    }),
  }
}

export const siteAutomationsRun = (): DashboardApiRun | null => {
  const answer = docsMethodNamed(SITE_AUTOMATIONS_RUN_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiRun
  } catch {
    return null
  }
}
