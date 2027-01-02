import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import { Check, Minus } from '@phosphor-icons/react'
import { cva } from 'class-variance-authority'
import * as React from 'react'

import type { CheckboxProps } from '#ui/types/interfaces/ui'
import type { ControlFlip } from '#ui/types/types/ui'
import { CHECKBOX_BOX } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export const checkboxVariants = cva(
  `${CHECKBOX_BOX} touch-target peer cursor-pointer [--touch-reach-x:0.875rem] [--touch-reach-y:0.875rem] focus-visible:outline-none disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50`,
  {
    variants: {
      variant: {
        default:
          'ring-offset-background focus-visible:ring-ring data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:ring-2 focus-visible:ring-offset-2',
        auth: 'border-black/25 bg-white data-[state=checked]:border-[#141210] data-[state=checked]:bg-[#141210] data-[state=checked]:text-[#F7F4EC] focus-visible:ring-[3px] focus-visible:ring-black/15 dark:border-white/25 dark:bg-white/[0.04] dark:data-[state=checked]:border-[#F7F4EC] dark:data-[state=checked]:bg-[#F7F4EC] dark:data-[state=checked]:text-[#141210] dark:focus-visible:ring-white/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  ({ className, variant, checked, onCheckedChange, ...props }, ref) => {
    const [flip, setFlip] = React.useState<ControlFlip<CheckboxPrimitive.CheckedState> | null>(
      null,
    )
    if (flip && checked !== flip.from) setFlip(null)
    const shown = checked !== undefined && flip?.from === checked ? flip.to : checked

    const change = (next: CheckboxPrimitive.CheckedState) => {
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
      <CheckboxPrimitive.Root
        ref={ref}
        className={cn(checkboxVariants({ variant }), className)}
        checked={shown}
        onCheckedChange={change}
        {...props}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
          {shown === 'indeterminate' ? (
            <Minus weight="bold" className="size-3" />
          ) : (
            <Check weight="bold" className="size-3" />
          )}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    )
  },
)
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
