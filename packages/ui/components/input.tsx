import { cva } from 'class-variance-authority'
import * as React from 'react'

import type { InputProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'

const inputVariants = cva(
  'w-full text-ellipsis focus-visible:outline-none disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'border-input bg-card ring-offset-background file:text-foreground placeholder:text-muted-foreground focus-visible:ring-ring flex rounded-control border transition-hover file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-2 focus-visible:ring-offset-2 aria-invalid:border-destructive/60 aria-invalid:focus-visible:ring-destructive/30',
        auth: 'rounded-control border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-[#141210] dark:text-[#F7F4EC] transition-hover placeholder:text-black/30 dark:placeholder:text-white/30 backdrop-blur-sm focus-visible:border-black/25 dark:focus-visible:border-white/25 focus-visible:bg-white dark:focus-visible:bg-white/[0.07] focus-visible:ring-4 focus-visible:ring-black/[0.06] dark:focus-visible:ring-white/[0.06] aria-invalid:border-red-500/50 aria-invalid:focus-visible:ring-red-500/10',
      },
      size: {
        sm: 'h-[calc(2rem+var(--control-grow))] px-3 text-base md:pointer-fine:text-sm',
        md: 'h-[calc(2.25rem+var(--control-grow))] px-3 text-base md:pointer-fine:text-sm',
        lg: 'h-11 px-4 text-base md:pointer-fine:text-[15px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant, size, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(inputVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

export { Input, inputVariants }
