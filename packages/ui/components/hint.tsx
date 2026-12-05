import { Slot } from 'radix-ui'
import * as React from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '#ui/components/tooltip'
import { HINT_TAP_GRACE_MS, HINT_DEFAULT_ALIGN } from '#ui/constants/ui'
import { Kbd } from '#ui/components/kbd'
import { cn } from '#ui/lib/utils'
import type { HintProps } from '#ui/types/interfaces/ui'
import { runsOwnAction } from '#ui/lib/hint'

export const Hint = React.forwardRef<React.ElementRef<typeof TooltipTrigger>, HintProps>(
  function Hint(
    {
      label,
      keys,
      children,
      className,
      side,
      align = HINT_DEFAULT_ALIGN,
      sideOffset,
      variant,
      delayDuration,
      ...triggerProps
    },
    ref,
  ) {
    const [open, setOpen] = React.useState(false)
    const tappedAt = React.useRef(0)
    const openBeforeTap = React.useRef(false)

    if (label === undefined || label === null || label === false || label === '') {
      return (
        <Slot.Slot ref={ref} {...triggerProps}>
          {children}
        </Slot.Slot>
      )
    }

    return (
      <Tooltip
        delayDuration={delayDuration}
        open={open}
        onOpenChange={(next) => {
          if (!next && performance.now() - tappedAt.current < HINT_TAP_GRACE_MS) return
          setOpen(next)
        }}
      >
        <TooltipTrigger
          asChild
          ref={ref}
          {...triggerProps}
          onPointerDown={(event) => {
            triggerProps.onPointerDown?.(event)
            openBeforeTap.current = open
          }}
          onPointerUp={(event) => {
            triggerProps.onPointerUp?.(event)
            if (event.pointerType !== 'touch' || runsOwnAction(event.currentTarget)) return
            tappedAt.current = performance.now()
            setOpen(!openBeforeTap.current)
          }}
        >
          {children}
        </TooltipTrigger>
        <TooltipContent
          side={side ?? 'top'}
          align={align}
          sideOffset={sideOffset}
          variant={variant}
          className={cn(keys ? 'flex items-center gap-2' : undefined, className)}
        >
          {label}
          {keys ? <Kbd keys={keys} size="sm" tone="tooltip" /> : null}
        </TooltipContent>
      </Tooltip>
    )
  },
)
