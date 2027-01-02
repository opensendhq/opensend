import { cva, type VariantProps } from 'class-variance-authority'
import { Toggle as TogglePrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '#ui/lib/utils'

const toggleVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium transition-hover hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline:
          'border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground',
        chip: 'rounded-full border border-input bg-transparent hover:bg-accent hover:text-accent-foreground data-[state=on]:border-foreground/40 aria-pressed:border-foreground/40',
      },
      size: {
        default: 'h-[calc(2.25rem+var(--control-grow))] min-w-[calc(2.25rem+var(--control-grow))] px-2',
        sm: 'h-[calc(2rem+var(--control-grow))] min-w-[calc(2rem+var(--control-grow))] px-1.5',
        lg: 'h-10 px-2.5 min-w-10',
        iconTiny:
          'size-[calc(1.5rem+var(--control-grow))] rounded-control-inset px-0 [&_svg]:size-3.5',
        chip: 'h-[calc(2rem+var(--control-grow))] px-3 text-caption',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>
>(({ className, variant, size, ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    className={cn(toggleVariants({ variant, size, className }))}
    {...props}
  />
))

Toggle.displayName = TogglePrimitive.Root.displayName

export { Toggle, toggleVariants }
