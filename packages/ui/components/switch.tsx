import { Switch as SwitchPrimitives } from 'radix-ui'
import * as React from 'react'

import type { ControlFlip } from '#ui/types/types/ui'
import { cn } from '#ui/lib/utils'

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, checked, onCheckedChange, ...props }, ref) => {
  const [flip, setFlip] = React.useState<ControlFlip<boolean> | null>(null)
  if (flip && checked !== flip.from) setFlip(null)
  const shown = checked !== undefined && flip?.from === checked ? flip.to : checked

  const change = (next: boolean) => {
    if (checked !== undefined) setFlip({ from: checked, to: next })
    const saving = onCheckedChange?.(next) as unknown
    if (saving instanceof Promise) {
      void saving.then(
        (saved) => {
          if (saved === false) setFlip(null)
        },
        () => setFlip(null),
      )
    }
  }

  return (
    <SwitchPrimitives.Root
      className={cn(
        'focus-visible:ring-ring focus-visible:ring-offset-background data-[state=unchecked]:bg-input touch-target peer inline-flex h-4 w-7 shrink-0 [--touch-reach-y:0.875rem] cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50 data-[state=checked]:bg-[var(--accent-solid)]',
        className,
      )}
      {...props}
      checked={shown}
      onCheckedChange={change}
      ref={ref}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          'pointer-events-none relative block h-3 w-3 rounded-full bg-(--switch-thumb) shadow-lg ring-0 transition-hover data-[state=checked]:right-1 data-[state=checked]:translate-x-4 data-[state=checked]:bg-(--switch-thumb-on) data-[state=unchecked]:translate-x-0',
        )}
      />
    </SwitchPrimitives.Root>
  )
})
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
