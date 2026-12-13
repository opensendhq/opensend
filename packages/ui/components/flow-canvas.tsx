import '@xyflow/react/dist/base.css'
import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  getViewportForBounds,
  useReactFlow,
  type Node,
} from '@xyflow/react'
import {
  FLOW_BACKGROUND_DOT,
  FLOW_BACKGROUND_GAP,
  FLOW_CANVAS_CLASS,
  FLOW_CANVAS_FRAME_CLASS,
  FLOW_COARSE_POINTER_QUERY,
  FLOW_COLOR_MODE,
  FLOW_FIT_MAX_ZOOM,
  FLOW_FIT_OPTIONS,
  FLOW_FIT_PADDING,
  FLOW_INITIAL_FIT_OPTIONS,
  FLOW_MAX_ZOOM,
  FLOW_MINIMAP_CLASS,
  FLOW_MINIMAP_NODE_RADIUS,
  FLOW_MINIMAP_POSITION,
  FLOW_MIN_ZOOM,
  FLOW_MOTION_MS,
  FLOW_PRO_OPTIONS,
  FLOW_START_MIN_ZOOM,
  FLOW_START_TOP,
  FLOW_WHOLE_MIN_ZOOM,
  FLOW_WHOLE_START,
  FLOW_ZOOM_OPTIONS,
} from '#ui/constants/flow'
import type {
  FlowCanvasProps,
  FlowFocusProps,
  FlowRestartProps,
  FlowStartView,
} from '#ui/types/interfaces/flow'
import { cn } from '#ui/lib/utils'
import { useMediaQuery } from '#ui/hooks/use-media-query'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const startViewOf = (nodes: Node[], frame: DOMRect, startId: string): FlowStartView => {
  const start = nodes.find((node) => node.id === startId)
  if (!start || frame.width === 0 || frame.height === 0) return FLOW_WHOLE_START
  const left = Math.min(...nodes.map((node) => node.position.x))
  const top = Math.min(...nodes.map((node) => node.position.y))
  const right = Math.max(...nodes.map((node) => node.position.x + (node.width ?? 0)))
  const bottom = Math.max(...nodes.map((node) => node.position.y + (node.height ?? 0)))
  const whole = getViewportForBounds(
    { x: left, y: top, width: right - left, height: bottom - top },
    frame.width,
    frame.height,
    FLOW_MIN_ZOOM,
    FLOW_FIT_MAX_ZOOM,
    FLOW_FIT_PADDING,
  )
  if (whole.zoom >= FLOW_WHOLE_MIN_ZOOM) return FLOW_WHOLE_START
  const across = frame.width / ((right - left) * (1 + FLOW_FIT_PADDING))
  const zoom = Math.min(FLOW_FIT_MAX_ZOOM, Math.max(FLOW_START_MIN_ZOOM, across))
  return {
    fit: false,
    viewport: {
      x: frame.width / 2 - (start.position.x + (start.width ?? 0) / 2) * zoom,
      y: FLOW_START_TOP - start.position.y * zoom,
      zoom,
    },
  }
}

function FlowFocus({ nodes, focusId, focusToken }: FlowFocusProps) {
  const { getZoom, setCenter } = useReactFlow()

  useEffect(() => {
    if (!focusId || focusToken === 0) return
    const node = nodes.find((candidate) => candidate.id === focusId)
    if (!node) return
    void setCenter(
      node.position.x + (node.width ?? 0) / 2,
      node.position.y + (node.height ?? 0) / 2,
      { zoom: getZoom(), duration: FLOW_MOTION_MS },
    )
  }, [focusToken])

  return null
}

function FlowRestart({ nodes, frame, startId, startToken }: FlowRestartProps) {
  const { fitView, setViewport } = useReactFlow()
  const settled = useRef(startToken)

  useEffect(() => {
    if (settled.current === startToken) return
    settled.current = startToken
    const waiting = requestAnimationFrame(() => {
      const box = frame.current?.getBoundingClientRect()
      if (!box || !startId) return
      const view = startViewOf(nodes, box, startId)
      if (view.fit) void fitView(FLOW_FIT_OPTIONS)
      else void setViewport(view.viewport, FLOW_ZOOM_OPTIONS)
    })
    return () => cancelAnimationFrame(waiting)
  }, [startToken])

  return null
}

export function FlowCanvas({
  nodes,
  edges,
  nodeTypes,
  edgeTypes,
  focusId = null,
  focusToken = 0,
  startId = null,
  startToken = 0,
  label,
  minimap = false,
  pageScroll = false,
  onPaneClick,
  onNodeClick,
  className,
  children,
}: FlowCanvasProps) {
  const touchScrolls = useMediaQuery(FLOW_COARSE_POINTER_QUERY) && pageScroll
  const frame = useRef<HTMLElement>(null)
  const [start, setStart] = useState<FlowStartView | null>(startId ? null : FLOW_WHOLE_START)

  useLayoutEffect(() => {
    if (start || !startId || !frame.current) return
    setStart(startViewOf(nodes, frame.current.getBoundingClientRect(), startId))
  }, [])

  return (
    <ReactFlowProvider>
      <section
        ref={frame}
        aria-label={label}
        data-touch-scroll={touchScrolls || undefined}
        className={cn(FLOW_CANVAS_FRAME_CLASS, className)}
      >
        {start ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView={start.fit}
            fitViewOptions={FLOW_INITIAL_FIT_OPTIONS}
            defaultViewport={start.viewport}
            minZoom={FLOW_MIN_ZOOM}
            maxZoom={FLOW_MAX_ZOOM}
            nodesDraggable={false}
            nodesConnectable={false}
            nodesFocusable={false}
            edgesFocusable={false}
            elementsSelectable={false}
            zoomOnDoubleClick={false}
            panOnDrag={!touchScrolls}
            panOnScroll={!pageScroll}
            zoomOnScroll={!pageScroll}
            preventScrolling={!pageScroll}
            deleteKeyCode={null}
            selectionKeyCode={null}
            multiSelectionKeyCode={null}
            proOptions={FLOW_PRO_OPTIONS}
            forceColorMode={FLOW_COLOR_MODE}
            onPaneClick={onPaneClick}
            onNodeClick={(_event, node) => onNodeClick?.(node.id)}
            className={FLOW_CANVAS_CLASS}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={FLOW_BACKGROUND_GAP}
              size={FLOW_BACKGROUND_DOT}
            />
            {minimap && (
              <MiniMap
                pannable
                zoomable
                position={FLOW_MINIMAP_POSITION}
                nodeBorderRadius={FLOW_MINIMAP_NODE_RADIUS}
                className={FLOW_MINIMAP_CLASS}
              />
            )}
            <FlowFocus nodes={nodes} focusId={focusId} focusToken={focusToken} />
            <FlowRestart nodes={nodes} frame={frame} startId={startId} startToken={startToken} />
            {children}
          </ReactFlow>
        ) : null}
      </section>
    </ReactFlowProvider>
  )
}
