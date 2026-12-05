import { Tooltip as TooltipPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import * as React from 'react'

import { EDGE_SURFACE_CLASS } from '#ui/constants/tones'
import {
  MENU_CONTENT_RADIUS,
  MENU_SIDE_OFFSET,
  TOOLTIP_ARROW_CLASS,
  TOOLTIP_ARROW_EDGE_CLASS,
  TOOLTIP_SURFACE_CLASS,
  TOOLTIP_LOOKS,
} from '#ui/constants/ui'
import type { TooltipContentProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'

const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

export const tooltipVariants = cva(
  cn(
    TOOLTIP_SURFACE_CLASS,
    'text-background dark:text-secondary-foreground origin-(--radix-tooltip-content-transform-origin) animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 z-[100000] w-fit max-w-72 select-none text-balance leading-snug shadow-md',
  ),
  {
    variants: {
      variant: {
        [TOOLTIP_LOOKS.DEFAULT]: 'rounded-lg px-2 py-1 text-caption',
        [TOOLTIP_LOOKS.DETAIL]: cn(MENU_CONTENT_RADIUS, 'flex flex-col items-start gap-0.5 px-2.5 py-2 text-[12.5px]'),
        [TOOLTIP_LOOKS.EDGE]: cn(
          EDGE_SURFACE_CLASS,
          'dark:bg-card dark:border-tone-edge dark:text-foreground flex w-64 max-w-[calc(100vw-2rem)] flex-col overflow-hidden text-wrap p-0 text-left text-[13px] leading-5',
        ),
      },
    },
    defaultVariants: {
      variant: TOOLTIP_LOOKS.DEFAULT,
    },
  },
)

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(({ className, sideOffset = MENU_SIDE_OFFSET, variant, children, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(tooltipVariants({ variant }), className)}
      {...props}
    >
      {children}
      {variant === TOOLTIP_LOOKS.EDGE ? null : (
        <TooltipPrimitive.Arrow asChild width={10} height={5}>
          <svg viewBox="0 0 10 5" aria-hidden className="block -translate-y-px overflow-visible">
            <path d="M0 0L5 5L10 0Z" className={TOOLTIP_ARROW_CLASS} />
            <path d="M0 0L5 5L10 0" strokeWidth={1} className={TOOLTIP_ARROW_EDGE_CLASS} />
          </svg>
        </TooltipPrimitive.Arrow>
      )}
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
