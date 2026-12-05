import { startedInsideNestedLayer } from '#ui/components/menu-layers'
import { LayerChainContext } from '#ui/lib/layer-chain-context'
import type { PopoverContentProps, PopoverProps } from '#ui/types/types/ui'
import { useLayerOpen } from '#ui/hooks/use-layer-open'
import { cva } from 'class-variance-authority'
import { Popover as PopoverPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '#ui/lib/utils'
import { EDGE_SURFACE_CLASS } from '#ui/constants/tones'
import { MENU_SIDE_OFFSET, POPOVER_ALIGNS, POPOVER_SURFACES } from '#ui/constants/ui'

const popoverContentVariants = cva(
  'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-99999 w-72 max-w-[calc(100vw-1rem)] outline-none',
  {
    variants: {
      surface: {
        [POPOVER_SURFACES.SOFT]:
          'bg-popover text-popover-foreground rounded-md border p-4 shadow-md ds:shadow-overlay',
        [POPOVER_SURFACES.EDGE]: cn(EDGE_SURFACE_CLASS, 'overflow-hidden'),
      },
    },
    defaultVariants: {
      surface: POPOVER_SURFACES.SOFT,
    },
  },
)

function Popover({ open, defaultOpen, onOpenChange, children, ...props }: PopoverProps) {
  const layer = useLayerOpen({ open, defaultOpen, onOpenChange })

  return (
    <LayerChainContext value={layer.chain}>
      <PopoverPrimitive.Root {...props} open={layer.open} onOpenChange={layer.setOpen}>
        {children}
      </PopoverPrimitive.Root>
    </LayerChainContext>
  )
}

const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverAnchor = PopoverPrimitive.Anchor

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(
  (
    {
      className,
      surface,
      align = POPOVER_ALIGNS.CENTER,
      sideOffset = MENU_SIDE_OFFSET,
      onInteractOutside,
      ...props
    },
    ref,
  ) => (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        data-nested-layer
        onInteractOutside={(event) => {
          onInteractOutside?.(event)
          if (event.defaultPrevented) return
          if (startedInsideNestedLayer(event.detail.originalEvent)) event.preventDefault()
        }}
        className={cn(popoverContentVariants({ surface }), className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  ),
)
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverAnchor, PopoverContent }
