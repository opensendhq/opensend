import {
  DASHBOARD_EDITOR_BACK_UNSET,
  DASHBOARD_EDITOR_ELLIPSIS,
  DASHBOARD_EDITOR_END_LABEL,
  DASHBOARD_EDITOR_JUMP_WIDTH,
  DASHBOARD_EDITOR_LABEL_MAX,
  DASHBOARD_EDITOR_MARKER_PREFIX,
  DASHBOARD_EDITOR_MISSING_STEP,
  DASHBOARD_EDITOR_ORPHAN_GAP,
  DASHBOARD_EDITOR_SLOTS,
  DASHBOARD_EDITOR_TRIGGER_ID,
} from '@/constants/dashboard-automation-editor'
import { editorBackTo, editorContinuesAt } from '@/constants/dashboard-automation-editor-copy'
import {
  FLOW_END_HEIGHT,
  FLOW_END_WIDTH,
  FLOW_LAYOUT_METRICS,
  FLOW_NODE_HEIGHT,
  FLOW_NODE_WIDTH,
} from '@/constants/flow'
import {
  editorEdgeId,
  editorIsLast,
  editorPathsOf,
  editorStepTitle,
} from '@/lib/dashboard-automation-editor'
import { layoutFlowTree } from '@/lib/flow-layout'
import type {
  DashboardEditorAnchor,
  DashboardEditorGraph,
} from '@/types/interfaces/dashboard-automation-editor'
import type { FlowLayout, FlowTreeBranch, FlowTreeNode } from '@/types/interfaces/flow'
import type { DashboardApiAutomationStep } from '@/types/types/dashboard-api'
import type { DashboardEditorSlot } from '@/types/types/dashboard-automation-editor'

const shortened = (title: string): string =>
  title.length > DASHBOARD_EDITOR_LABEL_MAX
    ? `${title.slice(0, DASHBOARD_EDITOR_LABEL_MAX)}${DASHBOARD_EDITOR_ELLIPSIS}`
    : title

export const editorGraphOf = (steps: DashboardApiAutomationStep[]): DashboardEditorGraph => {
  const byId = new Map(steps.map((step) => [step.id, step]))
  const anchors = new Map<string, DashboardEditorAnchor>()
  const markers = new Map<string, string>()
  const drawn = new Set<string>()

  const markerOf = (edgeId: string, label: string, width: number): FlowTreeNode => {
    const id = `${DASHBOARD_EDITOR_MARKER_PREFIX}${edgeId}`
    markers.set(id, label)
    return { id, width, height: FLOW_END_HEIGHT, branches: [] }
  }

  const cardOf = (step: DashboardApiAutomationStep): FlowTreeNode => {
    drawn.add(step.id)
    return {
      id: step.id,
      width: FLOW_NODE_WIDTH,
      height: FLOW_NODE_HEIGHT,
      branches: editorIsLast(step.kind)
        ? []
        : editorPathsOf(step).map(([slot, to]) => branchOf(step.id, slot, to)),
    }
  }

  const nodeOf = (id: string | null, edgeId: string): FlowTreeNode => {
    if (id === null) return markerOf(edgeId, DASHBOARD_EDITOR_END_LABEL(), FLOW_END_WIDTH)
    const step = byId.get(id)
    if (!step) return markerOf(edgeId, DASHBOARD_EDITOR_MISSING_STEP(), DASHBOARD_EDITOR_JUMP_WIDTH)
    if (!drawn.has(id)) return cardOf(step)
    return markerOf(
      edgeId,
      editorContinuesAt(shortened(editorStepTitle(step))),
      DASHBOARD_EDITOR_JUMP_WIDTH,
    )
  }

  const backOf = (id: string, to: string | null): FlowTreeNode => {
    const target = to ? byId.get(to) : undefined
    if (!target) return markerOf(id, DASHBOARD_EDITOR_BACK_UNSET(), DASHBOARD_EDITOR_JUMP_WIDTH)
    return markerOf(id, editorBackTo(shortened(editorStepTitle(target))), DASHBOARD_EDITOR_JUMP_WIDTH)
  }

  const branchOf = (from: string, slot: DashboardEditorSlot, to: string | null): FlowTreeBranch => {
    const id = editorEdgeId(from, slot)
    anchors.set(id, { from, slot, to })
    return { id, node: slot === DASHBOARD_EDITOR_SLOTS.BACK ? backOf(id, to) : nodeOf(to, id) }
  }

  const main = layoutFlowTree(
    {
      id: DASHBOARD_EDITOR_TRIGGER_ID,
      width: FLOW_NODE_WIDTH,
      height: FLOW_NODE_HEIGHT,
      branches: [
        branchOf(DASHBOARD_EDITOR_TRIGGER_ID, DASHBOARD_EDITOR_SLOTS.ENTRY, steps[0]?.id ?? null),
      ],
    },
    FLOW_LAYOUT_METRICS,
  )

  const pointed = new Set(
    steps.flatMap((step) => editorPathsOf(step).flatMap(([, to]) => (to ? [to] : []))),
  )
  const loose = new Set<string>()
  const nodes = [...main.nodes]
  const edges = [...main.edges]
  let right = main.width
  let bottom = main.height
  for (const step of [...steps.filter((each) => !pointed.has(each.id)), ...steps]) {
    if (drawn.has(step.id)) continue
    const tree: FlowLayout = layoutFlowTree(cardOf(step), FLOW_LAYOUT_METRICS)
    const offset = right + DASHBOARD_EDITOR_ORPHAN_GAP
    for (const node of tree.nodes) {
      loose.add(node.id)
      nodes.push({ ...node, x: node.x + offset })
    }
    edges.push(...tree.edges)
    right = offset + tree.width
    bottom = Math.max(bottom, tree.height)
  }

  return { layout: { nodes, edges, width: right, height: bottom }, anchors, markers, loose }
}
