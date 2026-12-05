import {
  DESIGN_SYSTEM_FLOW_BRANCH_ID,
  DESIGN_SYSTEM_FLOW_BRANCH_REASON,
  DESIGN_SYSTEM_FLOW_CONTROL_LABELS,
  DESIGN_SYSTEM_FLOW_DRAG_FORMAT,
  DESIGN_SYSTEM_FLOW_EDGE_TYPE,
  DESIGN_SYSTEM_FLOW_EDGE_TYPES,
  DESIGN_SYSTEM_FLOW_END_PREFIX,
  DESIGN_SYSTEM_FLOW_FULL_REASON,
  DESIGN_SYSTEM_FLOW_INITIAL_LANES,
  DESIGN_SYSTEM_FLOW_KINDS,
  DESIGN_SYSTEM_FLOW_LANE_IDS,
  DESIGN_SYSTEM_FLOW_LANE_LIMIT,
  DESIGN_SYSTEM_FLOW_LANE_ORDER,
  DESIGN_SYSTEM_FLOW_LANE_REASON,
  DESIGN_SYSTEM_FLOW_LOOKS,
  DESIGN_SYSTEM_FLOW_NODE_KINDS,
  DESIGN_SYSTEM_FLOW_NODE_TYPES,
  DESIGN_SYSTEM_FLOW_PALETTE,
  DESIGN_SYSTEM_FLOW_STAGE_CLASS,
  DESIGN_SYSTEM_FLOW_TRIGGER,
  DESIGN_SYSTEM_FLOW_TRIGGER_ID,
} from '@/constants/design-system-flow'
import {
  FLOW_END_HEIGHT,
  FLOW_END_WIDTH,
  FLOW_LAYOUT_METRICS,
  FLOW_NODE_HEIGHT,
  FLOW_NODE_WIDTH,
} from '@/constants/flow'
import { layoutFlowTree } from '@/lib/flow-layout'
import { flowPortHandles } from '@/lib/flow-nodes'
import type {
  DesignSystemFlowAnchor,
  DesignSystemFlowCardData,
  DesignSystemFlowLanes,
  DesignSystemFlowStageProps,
  DesignSystemFlowStep,
} from '@/types/interfaces/design-system-flow'
import type { FlowTreeNode } from '@/types/interfaces/flow'
import { FlowAddEdgeScope } from '@repo/ui/components/flow-add-edge-scope'
import { FlowCanvas } from '@repo/ui/components/flow-canvas'
import { FlowControls } from '@repo/ui/components/flow-controls'
import { FlowPaletteItem } from '@repo/ui/components/flow-palette-item'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { FLOW_EDGE_TONES } from '@repo/ui/constants/flow'
import type { FlowAddEdgeData, FlowAddEdgeScopeValue } from '@repo/ui/types/interfaces/flow'
import type { Edge, Node } from '@xyflow/react'
import { cn } from '@repo/ui/lib/utils'
import { useMemo, useRef, useState } from 'react'

export function DesignSystemFlowStage({
  initialLanes = DESIGN_SYSTEM_FLOW_INITIAL_LANES,
  limit = DESIGN_SYSTEM_FLOW_LANE_LIMIT,
  triggerSummary,
  branchSummary,
  label,
  className,
  onLanesChange,
}: DesignSystemFlowStageProps) {
  const [lanes, setOwnLanes] = useState<DesignSystemFlowLanes>(initialLanes)
  const setLanes = (change: (current: DesignSystemFlowLanes) => DesignSystemFlowLanes) => {
    const next = change(lanes)
    setOwnLanes(next)
    onLanesChange?.(next)
  }
  const [selection, setSelection] = useState<string | null>(null)
  const [dragKind, setDragKind] = useState<DesignSystemFlowStep['kind'] | null>(null)
  const [minimap, setMinimap] = useState(false)
  const [focusToken, setFocusToken] = useState(0)
  const serial = useRef(0)

  const full = (lane: DesignSystemFlowAnchor['lane']) =>
    lanes[lane].length >= limit
  const roomy = DESIGN_SYSTEM_FLOW_LANE_ORDER.find((lane) => !full(lane)) ?? null

  const blocked = (kind: DesignSystemFlowStep['kind'], lane: DesignSystemFlowAnchor['lane']) => {
    if (kind === DESIGN_SYSTEM_FLOW_KINDS.BRANCH) return DESIGN_SYSTEM_FLOW_BRANCH_REASON
    return full(lane) ? DESIGN_SYSTEM_FLOW_LANE_REASON : null
  }

  const insert = (kind: DesignSystemFlowStep['kind'], anchor: DesignSystemFlowAnchor) => {
    if (blocked(kind, anchor.lane)) return
    serial.current += 1
    const step: DesignSystemFlowStep = { id: `${kind}-${serial.current}`, kind }
    setLanes((current) => ({
      ...current,
      [anchor.lane]: [
        ...current[anchor.lane].slice(0, anchor.index),
        step,
        ...current[anchor.lane].slice(anchor.index),
      ],
    }))
    setSelection(step.id)
    setFocusToken((token) => token + 1)
  }

  const remove = (id: string) => {
    setLanes((current) => ({
      main: current.main.filter((step) => step.id !== id),
      yes: current.yes.filter((step) => step.id !== id),
      no: current.no.filter((step) => step.id !== id),
    }))
    setSelection((current) => (current === id ? null : current))
  }

  const graph = useMemo(() => {
    const anchors = new Map<string, DesignSystemFlowAnchor>()
    const edgeOf = (lane: DesignSystemFlowAnchor['lane'], index: number) => {
      const id = `${lane}:${index}`
      anchors.set(id, { lane, index })
      return id
    }
    const endOf = (lane: DesignSystemFlowAnchor['lane']): FlowTreeNode => ({
      id: `${DESIGN_SYSTEM_FLOW_END_PREFIX}${lane}`,
      width: FLOW_END_WIDTH,
      height: FLOW_END_HEIGHT,
      branches: [],
    })
    const laneOf = (lane: DesignSystemFlowAnchor['lane'], tail: FlowTreeNode) =>
      lanes[lane].reduceRight<FlowTreeNode>(
        (next, step, index) => ({
          id: step.id,
          width: FLOW_NODE_WIDTH,
          height: FLOW_NODE_HEIGHT,
          branches: [{ id: edgeOf(lane, index + 1), node: next }],
        }),
        tail,
      )
    const branch: FlowTreeNode = {
      id: DESIGN_SYSTEM_FLOW_BRANCH_ID,
      width: FLOW_NODE_WIDTH,
      height: FLOW_NODE_HEIGHT,
      branches: [
        {
          id: edgeOf(DESIGN_SYSTEM_FLOW_LANE_IDS.YES, 0),
          node: laneOf(DESIGN_SYSTEM_FLOW_LANE_IDS.YES, endOf(DESIGN_SYSTEM_FLOW_LANE_IDS.YES)),
        },
        {
          id: edgeOf(DESIGN_SYSTEM_FLOW_LANE_IDS.NO, 0),
          node: laneOf(DESIGN_SYSTEM_FLOW_LANE_IDS.NO, endOf(DESIGN_SYSTEM_FLOW_LANE_IDS.NO)),
        },
      ],
    }
    const root: FlowTreeNode = {
      id: DESIGN_SYSTEM_FLOW_TRIGGER_ID,
      width: FLOW_NODE_WIDTH,
      height: FLOW_NODE_HEIGHT,
      branches: [
        {
          id: edgeOf(DESIGN_SYSTEM_FLOW_LANE_IDS.MAIN, 0),
          node: laneOf(DESIGN_SYSTEM_FLOW_LANE_IDS.MAIN, branch),
        },
      ],
    }
    return { anchors, layout: layoutFlowTree(root, FLOW_LAYOUT_METRICS) }
  }, [lanes])

  const nodes = useMemo<Node[]>(() => {
    const steps = DESIGN_SYSTEM_FLOW_LANE_ORDER.flatMap((lane) => lanes[lane])
    return graph.layout.nodes.map((node) => {
      const frame = {
        id: node.id,
        position: { x: node.x, y: node.y },
        width: node.width,
        height: node.height,
        handles: flowPortHandles(node.width, node.height),
      }
      if (node.id.startsWith(DESIGN_SYSTEM_FLOW_END_PREFIX)) {
        return { ...frame, type: DESIGN_SYSTEM_FLOW_NODE_KINDS.END, data: {} }
      }
      const step = steps.find((candidate) => candidate.id === node.id)
      const fixed =
        node.id === DESIGN_SYSTEM_FLOW_BRANCH_ID
          ? DESIGN_SYSTEM_FLOW_LOOKS[DESIGN_SYSTEM_FLOW_KINDS.BRANCH]
          : DESIGN_SYSTEM_FLOW_TRIGGER
      const look = step ? DESIGN_SYSTEM_FLOW_LOOKS[step.kind] : fixed
      const data: DesignSystemFlowCardData = {
        icon: look.icon,
        title: look.label,
        summary:
          step?.summary ??
          (node.id === DESIGN_SYSTEM_FLOW_BRANCH_ID ? branchSummary : triggerSummary) ??
          look.summary,
        tone: look.tone,
        selected: selection === node.id,
        target: node.id !== DESIGN_SYSTEM_FLOW_TRIGGER_ID,
        removable: Boolean(step),
        onSelect: () => setSelection(node.id),
        onRemove: () => remove(node.id),
      }
      return { ...frame, type: DESIGN_SYSTEM_FLOW_NODE_KINDS.CARD, data }
    })
  }, [graph, lanes, selection, triggerSummary, branchSummary])

  const edges = useMemo<Edge<FlowAddEdgeData>[]>(
    () =>
      graph.layout.edges.map((edge) => {
        const anchor = graph.anchors.get(edge.id)
        const first = anchor?.index === 0
        const yes = first && anchor?.lane === DESIGN_SYSTEM_FLOW_LANE_IDS.YES
        const no = first && anchor?.lane === DESIGN_SYSTEM_FLOW_LANE_IDS.NO
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: DESIGN_SYSTEM_FLOW_EDGE_TYPE,
          data: {
            split: edge.split,
            label: yes ? 'Yes' : no ? 'No' : undefined,
            tone: yes ? FLOW_EDGE_TONES.YES : no ? FLOW_EDGE_TONES.NO : FLOW_EDGE_TONES.NEUTRAL,
          },
        }
      }),
    [graph],
  )

  const edgeScope = useMemo<FlowAddEdgeScopeValue>(
    () => ({
      addLabel: 'Add a step here',
      readOnly: false,
      dragging: dragKind !== null,
      accepts: (edgeId) => {
        const anchor = graph.anchors.get(edgeId)
        return Boolean(anchor && dragKind && blocked(dragKind, anchor.lane) === null)
      },
      menu: (edgeId) => {
        const anchor = graph.anchors.get(edgeId)
        if (!anchor) return null
        return DESIGN_SYSTEM_FLOW_PALETTE.map((kind) => (
          <MenuActionItem
            key={kind}
            icon={DESIGN_SYSTEM_FLOW_LOOKS[kind].icon}
            label={DESIGN_SYSTEM_FLOW_LOOKS[kind].label}
            reason={blocked(kind, anchor.lane)}
            onSelect={() => insert(kind, anchor)}
          />
        ))
      },
      onDrop: (edgeId, event) => {
        const anchor = graph.anchors.get(edgeId)
        const dropped = event.dataTransfer.getData(DESIGN_SYSTEM_FLOW_DRAG_FORMAT)
        const kind = DESIGN_SYSTEM_FLOW_PALETTE.find((value) => value === dropped)
        if (anchor && kind) insert(kind, anchor)
      },
    }),
    [graph, lanes, dragKind],
  )

  return (
    <div className={cn(DESIGN_SYSTEM_FLOW_STAGE_CLASS, className)}>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto border-b px-2 pb-4 pt-3 md:border-b-0 md:border-r">
        <div className="px-2">
          <p className="text-sm font-medium">Steps</p>
          <p className="text-muted-foreground mt-0.5 text-xs leading-snug">
            Drag a step onto a plus, or click a plus to pick one.
          </p>
        </div>
        <div role="group" aria-label="Steps" className="flex flex-col gap-0.5">
          {DESIGN_SYSTEM_FLOW_PALETTE.map((kind) => (
            <FlowPaletteItem
              key={kind}
              icon={DESIGN_SYSTEM_FLOW_LOOKS[kind].icon}
              label={DESIGN_SYSTEM_FLOW_LOOKS[kind].label}
              tone={DESIGN_SYSTEM_FLOW_LOOKS[kind].tone}
              reason={roomy ? blocked(kind, roomy) : DESIGN_SYSTEM_FLOW_FULL_REASON}
              dragFormat={DESIGN_SYSTEM_FLOW_DRAG_FORMAT}
              dragValue={kind}
              onPick={() => {
                if (roomy) insert(kind, { lane: roomy, index: lanes[roomy].length })
              }}
              onDragChange={(dragging) => setDragKind(dragging ? kind : null)}
            />
          ))}
        </div>
      </div>
      <div className="relative min-h-0 min-w-0">
        <div className="absolute inset-0">
          <FlowAddEdgeScope.Provider value={edgeScope}>
            <FlowCanvas
              nodes={nodes}
              edges={edges}
              nodeTypes={DESIGN_SYSTEM_FLOW_NODE_TYPES}
              edgeTypes={DESIGN_SYSTEM_FLOW_EDGE_TYPES}
              focusId={selection}
              focusToken={focusToken}
              minimap={minimap}
              label={label}
              onPaneClick={() => setSelection(null)}
            >
              <FlowControls
                minimap={minimap}
                onMinimapChange={setMinimap}
                labels={DESIGN_SYSTEM_FLOW_CONTROL_LABELS}
              />
            </FlowCanvas>
          </FlowAddEdgeScope.Provider>
        </div>
      </div>
    </div>
  )
}
