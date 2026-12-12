import {
  DASHBOARD_EDITOR_ADD_LABEL,
  DASHBOARD_EDITOR_CONTROL_LABELS,
  DASHBOARD_EDITOR_DRAG_FORMAT,
  DASHBOARD_EDITOR_EDGE_TYPE,
  DASHBOARD_EDITOR_NODE_KINDS,
  DASHBOARD_EDITOR_PALETTE,
  DASHBOARD_EDITOR_SENT_LABEL,
  DASHBOARD_EDITOR_STEP_LOOKS,
  DASHBOARD_EDITOR_TRIGGER_ID,
  DASHBOARD_EDITOR_TRIGGER_TITLE,
  DASHBOARD_EDITOR_WAITING_LABEL,
} from '@/constants/dashboard-automation-editor'
import { editorCountLabel } from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_EDITOR_EDGE_TYPES,
  DASHBOARD_EDITOR_NODE_TYPES,
} from '@/constants/dashboard-automation-editor-nodes'
import { DASHBOARD_STEP_KIND_LABELS } from '@/constants/dashboard-automation-text'
import {
  automationStepText,
  editorBlocked,
  editorEdgeData,
  editorIsLast,
  editorMarkOf,
  editorProblemsOf,
  editorStepTitle,
} from '@/lib/dashboard-automation-editor'
import { editorGraphOf } from '@/lib/dashboard-automation-editor-graph'
import { automationTriggerText } from '@/lib/dashboard-automation-text'
import { flowPortHandles } from '@/lib/flow-nodes'
import type {
  DashboardAutomationCanvasProps,
  DashboardAutomationCardData,
  DashboardAutomationMarkerData,
} from '@/types/interfaces/dashboard-automation-editor'
import { Lightning, PaperPlaneTilt, Users } from '@phosphor-icons/react'
import { DASHBOARD_AUTOMATION_STEP_KINDS } from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { FlowAddEdgeScope } from '@repo/ui/components/flow-add-edge-scope'
import { FlowCanvas } from '@repo/ui/components/flow-canvas'
import { FlowControls } from '@repo/ui/components/flow-controls'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { FLOW_NODE_TONES } from '@repo/ui/constants/flow'
import type { FlowAddEdgeData, FlowAddEdgeScopeValue } from '@repo/ui/types/interfaces/flow'
import type { Edge, Node } from '@xyflow/react'
import { Fragment, useMemo, useState } from 'react'

export function DashboardAutomationCanvas({
  name,
  draft,
  problems,
  stats,
  names,
  selection,
  focusToken,
  dragKind,
  readOnly,
  marks,
  triggerText,
  onSelect,
  onInsert,
}: DashboardAutomationCanvasProps) {
  const editorControlLabels = useMemo(() => DASHBOARD_EDITOR_CONTROL_LABELS(), [])
  const [minimap, setMinimap] = useState(false)
  const graph = useMemo(() => editorGraphOf(draft.steps), [draft.steps])

  const nodes = useMemo<Node[]>(() => {
    const byId = new Map(draft.steps.map((step) => [step.id, step]))
    const counts = new Map(stats.map((entry) => [entry.id, entry]))
    return graph.layout.nodes.map((node) => {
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
      const mark = marks
        ? (marks[node.id] ?? editorMarkOf([]))
        : editorMarkOf(editorProblemsOf(problems, node.id))
      const count = counts.get(node.id)
      const waiting = count?.here ?? 0
      const sent =
        step?.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL ? (count?.sent ?? 0) : 0
      const data: DashboardAutomationCardData = {
        icon: step ? DASHBOARD_EDITOR_STEP_LOOKS[step.kind].icon : Lightning,
        title: step ? editorStepTitle(step) : DASHBOARD_EDITOR_TRIGGER_TITLE(),
        summary: step
          ? automationStepText(step, names)
          : (triggerText ?? automationTriggerText(draft.trigger)),
        tone: step ? DASHBOARD_EDITOR_STEP_LOOKS[step.kind].tone : FLOW_NODE_TONES.ACCENT,
        selected: selection === node.id,
        muted: graph.loose.has(node.id),
        target: node.id !== DASHBOARD_EDITOR_TRIGGER_ID,
        source: step ? !editorIsLast(step.kind) : true,
        mark: mark.mark,
        markLabel: mark.label,
        count: waiting > 0 ? waiting : sent,
        countIcon: waiting > 0 ? Users : PaperPlaneTilt,
        countLabel:
          waiting > 0
            ? editorCountLabel(waiting, DASHBOARD_EDITOR_WAITING_LABEL())
            : editorCountLabel(sent, DASHBOARD_EDITOR_SENT_LABEL()),
        onSelect: () => onSelect(node.id),
      }
      return { ...frame, type: DASHBOARD_EDITOR_NODE_KINDS.CARD, data }
    })
  }, [graph, draft, problems, marks, triggerText, stats, names, selection, onSelect])

  const edges = useMemo<Edge<FlowAddEdgeData>[]>(() => {
    const byId = new Map(draft.steps.map((step) => [step.id, step]))
    return graph.layout.edges.map((edge) => {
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
    })
  }, [graph, draft.steps])

  const edgeScope = useMemo<FlowAddEdgeScopeValue>(
    () => ({
      addLabel: DASHBOARD_EDITOR_ADD_LABEL(),
      readOnly: Boolean(readOnly),
      dragging: dragKind !== null,
      accepts: (edgeId) => {
        const anchor = graph.anchors.get(edgeId)
        return Boolean(anchor && dragKind && editorBlocked(draft.steps, dragKind, anchor) === null)
      },
      menu: (edgeId) => {
        const anchor = graph.anchors.get(edgeId)
        if (!anchor) return null
        return DASHBOARD_EDITOR_PALETTE.map((section, position) => (
          <Fragment key={section.id}>
            {position > 0 ? <DropdownMenuSeparator /> : null}
            {section.kinds.map((kind) => (
              <MenuActionItem
                key={kind}
                icon={DASHBOARD_EDITOR_STEP_LOOKS[kind].icon}
                label={DASHBOARD_STEP_KIND_LABELS[kind]?.()}
                reason={editorBlocked(draft.steps, kind, anchor)}
                onSelect={() => onInsert(kind, anchor)}
              />
            ))}
          </Fragment>
        ))
      },
      onDrop: (edgeId, event) => {
        const anchor = graph.anchors.get(edgeId)
        const dropped = event.dataTransfer.getData(DASHBOARD_EDITOR_DRAG_FORMAT)
        const kind = valuesOf(DASHBOARD_AUTOMATION_STEP_KINDS).find((value) => value === dropped)
        if (anchor && kind) onInsert(kind, anchor)
      },
    }),
    [graph, draft.steps, dragKind, readOnly, onInsert],
  )

  return (
    <FlowAddEdgeScope.Provider value={edgeScope}>
      <FlowCanvas
        nodes={nodes}
        edges={edges}
        nodeTypes={DASHBOARD_EDITOR_NODE_TYPES}
        edgeTypes={DASHBOARD_EDITOR_EDGE_TYPES}
        focusId={selection}
        focusToken={focusToken}
        startId={DASHBOARD_EDITOR_TRIGGER_ID}
        minimap={minimap}
        label={name}
        onPaneClick={() => onSelect(null)}
      >
        <FlowControls minimap={minimap} onMinimapChange={setMinimap} labels={editorControlLabels} />
      </FlowCanvas>
    </FlowAddEdgeScope.Provider>
  )
}
