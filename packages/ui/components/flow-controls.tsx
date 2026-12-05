import {
  FLOW_COLLAPSE_HOTKEY,
  FLOW_CONTROLS_CLASS,
  FLOW_CONTROLS_POSITION,
  FLOW_EXPAND_KEYS,
  FLOW_FIT_OPTIONS,
  FLOW_NO_PAN_CLASS,
  FLOW_ZOOM_OPTIONS,
} from '#ui/constants/flow'
import {
  ArrowsInSimple,
  ArrowsOutSimple,
  CornersOut,
  MapTrifold,
  Minus,
  Plus,
} from '@phosphor-icons/react'
import type { FlowControlsProps } from '#ui/types/interfaces/flow'
import { Panel, useReactFlow } from '@xyflow/react'
import { ActionButton } from '#ui/components/action-button'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { overlayIsOpen } from '#ui/lib/action-button'
import { cn } from '#ui/lib/utils'
import { useHotkeys } from 'react-hotkeys-hook'

export function FlowControls({
  minimap,
  onMinimapChange,
  labels,
  expanded = false,
  onExpandedChange,
  className,
}: FlowControlsProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow()
  const minimapLabel = minimap ? labels.hideMinimap : labels.showMinimap
  const expandLabel = expanded ? labels.collapse : labels.expand

  useHotkeys(
    FLOW_COLLAPSE_HOTKEY,
    (event) => {
      if (!event.defaultPrevented && !overlayIsOpen()) onExpandedChange?.(false)
    },
    { enabled: expanded && Boolean(onExpandedChange), enableOnFormTags: true },
    [expanded, onExpandedChange],
  )

  return (
    <Panel
      position={FLOW_CONTROLS_POSITION}
      className={cn(FLOW_CONTROLS_CLASS, FLOW_NO_PAN_CLASS, className)}
    >
      <Hint label={labels.zoomOut}>
        <Button
          type="button"
          variant="ghost"
          size="iconCompact"
          aria-label={labels.zoomOut}
          onClick={() => void zoomOut(FLOW_ZOOM_OPTIONS)}
        >
          <Minus />
        </Button>
      </Hint>
      <Hint label={labels.zoomIn}>
        <Button
          type="button"
          variant="ghost"
          size="iconCompact"
          aria-label={labels.zoomIn}
          onClick={() => void zoomIn(FLOW_ZOOM_OPTIONS)}
        >
          <Plus />
        </Button>
      </Hint>
      <Hint label={labels.fit}>
        <Button
          type="button"
          variant="ghost"
          size="iconCompact"
          aria-label={labels.fit}
          onClick={() => void fitView(FLOW_FIT_OPTIONS)}
        >
          <CornersOut />
        </Button>
      </Hint>
      <span aria-hidden className="bg-border mx-0.5 h-4 w-px" />
      <Hint label={minimapLabel}>
        <Button
          type="button"
          variant="ghost"
          size="iconCompact"
          aria-label={minimapLabel}
          aria-pressed={minimap}
          className={cn(minimap && 'bg-accent text-accent-foreground')}
          onClick={() => onMinimapChange(!minimap)}
        >
          <MapTrifold />
        </Button>
      </Hint>
      {onExpandedChange ? (
        <>
          <span aria-hidden className="bg-border mx-0.5 h-4 w-px" />
          <Hint label={expandLabel}>
            <ActionButton
              type="button"
              variant="ghost"
              size="tiny"
              keys={FLOW_EXPAND_KEYS}
              aria-label={expandLabel}
              aria-pressed={expanded}
              className={cn('h-7 px-1.5', expanded && 'bg-accent text-accent-foreground')}
              onClick={() => onExpandedChange(!expanded)}
            >
              {expanded ? <ArrowsInSimple /> : <ArrowsOutSimple />}
            </ActionButton>
          </Hint>
        </>
      ) : null}
    </Panel>
  )
}
