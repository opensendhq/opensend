import type { LabelProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import { Label as LabelPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '#ui/lib/utils'

export const labelVariants = cva(
  'text-sm font-medium leading-none peer-disabled:pointer-events-none peer-disabled:cursor-default',
)

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, required, children, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn(labelVariants(), className)} {...props}>
    {children}
    {required && (
      <span aria-hidden="true" className="text-destructive ml-0.5">
        *
      </span>
    )}
  </LabelPrimitive.Root>
))
Label.displayName = LabelPrimitive.Root.displayName

export { Label }
