import type { TextareaProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import * as React from 'react'

import { cn } from '#ui/lib/utils'

const textareaVariants = cva(
  'placeholder:text-muted-foreground flex w-full resize-none focus-visible:outline-none disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'border-input bg-card ring-offset-background focus-visible:ring-ring aria-invalid:border-destructive/60 aria-invalid:focus-visible:ring-destructive/30 rounded-area border transition-hover focus-visible:ring-2 focus-visible:ring-offset-2',
        ghost: 'rounded-none border-0 bg-transparent',
      },
      size: {
        sm: 'min-h-16 px-3 py-1.5 text-base md:pointer-fine:text-sm',
        md: 'min-h-[80px] px-3 py-2 text-base md:pointer-fine:text-sm',
        lg: 'min-h-28 px-4 py-3 text-base md:pointer-fine:text-[15px]',
        line: 'field-sizing-content min-h-[calc(2.25rem+var(--control-grow))] px-3 py-2 text-base md:pointer-fine:text-support',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, variant, size, onKeyDown, ...props }, ref) => {
    const submitOnModEnter = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented || event.nativeEvent.isComposing) return
      if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
      const form = event.currentTarget.form
      if (!form) return
      event.preventDefault()
      form.requestSubmit()
    }
    return (
      <textarea
        className={cn(textareaVariants({ variant, size }), className)}
        ref={ref}
        onKeyDown={submitOnModEnter}
        {...props}
      />
    )
  },
)
Textarea.displayName = 'Textarea'

export { Textarea, textareaVariants }
