import * as ResizablePrimitive from 'react-resizable-panels'
import { DotsSixVertical } from '@phosphor-icons/react'
import { useId } from 'react'

import { clampPanelSize, pixelPanelBounds } from '#ui/lib/panel-bounds'
import { notePanelDrag, uiPrefsPanelStorage } from '#ui/lib/ui-prefs'
import { usePanelGroupWidth } from '#ui/hooks/use-panel-group-width'
import type { ResizablePanelProps } from '#ui/types/types/ui'
import { PANEL_RESIZE_GRIP_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

const ResizablePanelGroup = ({
  className,
  style,
  storage = uiPrefsPanelStorage,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.PanelGroup>) => (
  <ResizablePrimitive.PanelGroup
    storage={storage}
    className={cn(
      'flex h-full w-full min-w-0 data-[panel-group-direction=vertical]:flex-col',
      className,
    )}
    style={{ overflow: 'visible', ...style }}
    {...props}
  />
)
const ResizablePanel = ({
  solo = false,
  id,
  defaultSize,
  minSize,
  maxSize,
  minPx,
  maxPx,
  ...props
}: ResizablePanelProps) => {
  const generatedId = useId()
  const panelId = solo ? `${id ?? generatedId}:solo` : (id ?? generatedId)
  const groupWidth = usePanelGroupWidth((minPx || maxPx) && !solo ? panelId : null)
  const bounds = pixelPanelBounds(groupWidth, minSize, maxSize, minPx, maxPx)

  return (
    <ResizablePrimitive.Panel
      id={panelId}
      defaultSize={solo ? 100 : clampPanelSize(defaultSize, bounds.min, bounds.max)}
      minSize={solo ? undefined : bounds.min}
      maxSize={solo ? undefined : bounds.max}
      {...props}
    />
  )
}

const ResizableHandle = ({
  className,
  onDragging,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.PanelResizeHandle>) => (
  <ResizablePrimitive.PanelResizeHandle
    onDragging={(dragging: boolean) => {
      notePanelDrag()
      onDragging?.(dragging)
    }}
    onKeyDown={(event) => {
      notePanelDrag()
      onKeyDown?.(event)
    }}
    className={cn(
      'group/resize relative flex w-0.5 shrink-0 items-center justify-center bg-transparent outline-none',
      'mx-[3px] data-[panel-group-direction=vertical]:mx-0 data-[panel-group-direction=vertical]:my-[3px]',
      "before:absolute before:-inset-x-[5px] before:inset-y-0 before:content-['']",
      'after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2',
      'after:rounded-full after:bg-transparent after:transition-all',
      'hover:after:bg-border/80 hover:after:w-[3px]',
      'data-[resize-handle-state=drag]:after:bg-primary/40 data-[resize-handle-state=drag]:after:w-[3px]',
      'focus-visible:after:bg-primary/40 focus-visible:after:w-[3px]',
      'data-[panel-group-direction=vertical]:h-0.5 data-[panel-group-direction=vertical]:w-full',
      'data-[panel-group-direction=vertical]:before:-inset-y-[5px] data-[panel-group-direction=vertical]:before:inset-x-0',
      'data-[panel-group-direction=vertical]:after:inset-x-0 data-[panel-group-direction=vertical]:after:left-0',
      'data-[panel-group-direction=vertical]:after:h-px data-[panel-group-direction=vertical]:after:w-full',
      'data-[panel-group-direction=vertical]:after:-translate-y-1/2 data-[panel-group-direction=vertical]:after:translate-x-0',
      'data-[panel-group-direction=vertical]:hover:after:h-[3px]',
      className,
    )}
    {...props}
  >
    <span aria-hidden className={PANEL_RESIZE_GRIP_CLASS}>
      <DotsSixVertical weight="bold" className="size-3" />
    </span>
  </ResizablePrimitive.PanelResizeHandle>
)

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
