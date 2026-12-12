import {
  FLOW_ADD_POSITION_CLASS,
  FLOW_ADD_STATES,
  FLOW_DROP_EFFECT,
  FLOW_EDGE_ADD_RISE,
  FLOW_EDGE_LABEL_DROP,
  FLOW_EDGE_LABEL_TONES,
  FLOW_EDGE_RADIUS,
  FLOW_EDGE_TONES,
  FLOW_EDGE_TURN,
  FLOW_LABEL_CLASS,
  FLOW_NO_PAN_CLASS,
} from '#ui/constants/flow'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { BaseEdge, EdgeLabelRenderer, Position, getSmoothStepPath } from '@xyflow/react'
import type { FlowAddEdgeProps, FlowAddState } from '#ui/types/types/flow'
import { FlowAddEdgeScope } from '#ui/components/flow-add-edge-scope'
import { cva } from 'class-variance-authority'
import { Plus } from '@phosphor-icons/react'
import { Hint } from '#ui/components/hint'
import { useContext, useState } from 'react'
import { cn } from '#ui/lib/utils'

const flowAddZoneVariants = cva('rounded-xl border border-transparent transition-hover', {
  variants: {
    state: {
      [FLOW_ADD_STATES.IDLE]: 'size-6',
      [FLOW_ADD_STATES.BLOCKED]: 'size-6 opacity-30',
      [FLOW_ADD_STATES.TARGET]:
        'h-11 w-56 border-dashed border-[var(--accent-solid)]/45 bg-[var(--accent-wash)]/70',
      [FLOW_ADD_STATES.OVER]: 'h-11 w-56 border-[var(--accent-solid)] bg-[var(--accent-wash)]',
    },
  },
})

const flowAddButtonVariants = cva(
  'bg-background text-muted-foreground focus-visible:ring-ring flex size-6 items-center justify-center rounded-full border shadow-xs outline-none transition-hover focus-visible:ring-2 [&_svg]:size-3',
  {
    variants: {
      state: {
        [FLOW_ADD_STATES.IDLE]:
          'hover:text-foreground hover:border-foreground/40 hover:scale-110',
        [FLOW_ADD_STATES.BLOCKED]: '',
        [FLOW_ADD_STATES.TARGET]: 'border-[var(--accent-solid)]/60 text-foreground',
        [FLOW_ADD_STATES.OVER]: 'border-[var(--accent-solid)] text-foreground scale-110',
      },
    },
  },
)

export function FlowAddEdge({ id, sourceX, sourceY, targetX, targetY, data }: FlowAddEdgeProps) {
  const scope = useContext(FlowAddEdgeScope)
  const [open, setOpen] = useState(false)
  const [over, setOver] = useState(false)
  const [path] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition: Position.Bottom,
    targetX,
    targetY,
    targetPosition: Position.Top,
    borderRadius: FLOW_EDGE_RADIUS,
    centerY: sourceY + FLOW_EDGE_TURN,
  })
  const accepts = Boolean(scope?.dragging) && Boolean(scope?.accepts(id))
  if (over && !scope?.dragging) setOver(false)
  const state: FlowAddState = !scope?.dragging
    ? FLOW_ADD_STATES.IDLE
    : !accepts
      ? FLOW_ADD_STATES.BLOCKED
      : over
        ? FLOW_ADD_STATES.OVER
        : FLOW_ADD_STATES.TARGET

  return (
    <>
      <BaseEdge id={id} path={path} interactionWidth={0} />
      <EdgeLabelRenderer>
        {data?.label ? (
          <span
            style={{
              transform: `translate(-50%, -50%) translate(${targetX}px, ${sourceY + FLOW_EDGE_TURN + FLOW_EDGE_LABEL_DROP}px)`,
            }}
            className={cn(FLOW_LABEL_CLASS, FLOW_EDGE_LABEL_TONES[data.tone ?? FLOW_EDGE_TONES.NEUTRAL])}
          >
            {data.label}
          </span>
        ) : null}
        {scope && !scope.readOnly && !data?.locked ? (
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${targetX}px, ${targetY - FLOW_EDGE_ADD_RISE}px)`,
            }}
            className={cn(FLOW_ADD_POSITION_CLASS, FLOW_NO_PAN_CLASS, flowAddZoneVariants({ state }))}
            onDragOver={(event) => {
              if (!accepts) return
              event.preventDefault()
              event.dataTransfer.dropEffect = FLOW_DROP_EFFECT
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => {
              setOver(false)
              if (!accepts) return
              event.preventDefault()
              scope.onDrop(id, event)
            }}
          >
            <DropdownMenu open={open} onOpenChange={setOpen}>
              <Hint label={scope.addLabel}>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={scope.addLabel}
                    className={cn(
                      flowAddButtonVariants({ state }),
                      open && 'text-foreground border-[var(--accent-solid)]',
                    )}
                  >
                    <Plus weight="bold" />
                  </button>
                </DropdownMenuTrigger>
              </Hint>
              <DropdownMenuContent align="start" side="right" className="z-99999 w-60">
                {open ? scope.menu(id) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </EdgeLabelRenderer>
    </>
  )
}
