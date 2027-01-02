import type { CopyButtonProps } from '#ui/types/interfaces/ui'
import { COPY_REVEAL_CLASS } from '#ui/constants/ui'
import { Copy, Check } from '@phosphor-icons/react'
import { cva } from 'class-variance-authority'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { useEffect, useState } from 'react'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'

export const copyButtonVariants = cva(
  'touch-target focus-visible:ring-ring inline-flex shrink-0 cursor-pointer items-center justify-center transition-hover focus-visible:outline-none focus-visible:ring-2',
  {
    variants: {
      variant: {
        ghost: 'text-muted-foreground hover:text-foreground rounded-md',
        outline:
          'border-input text-muted-foreground hover:bg-accent hover:text-foreground rounded-control border bg-transparent',
      },
      size: {
        default: 'size-7',
        large: 'size-9',
      },
    },
    defaultVariants: { variant: 'ghost', size: 'default' },
  },
)

export function CopyButton({
  value,
  id,
  label = m['common.actions.copy'](),
  copiedLabel = m['common.actions.copied'](),
  variant,
  size,
  className,
  hint = true,
  reveal = true,
  onCopied,
  face,
  children,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      onCopied?.(true)
    } catch {
      onCopied?.(false)
    }
  }

  if (children) {
    return (
      <Button
        id={id}
        type="button"
        size="sm"
        variant={face}
        onClick={copy}
        data-copied={copied || undefined}
        className={className}
      >
        {copied ? <Check /> : <Copy />}
        <span aria-live="polite">{copied ? copiedLabel : children}</span>
      </Button>
    )
  }

  const trigger = (
    <button
      id={id}
      type="button"
      onClick={copy}
      aria-label={copied ? copiedLabel : label}
      data-copied={copied || undefined}
      className={cn(copyButtonVariants({ variant, size }), reveal && COPY_REVEAL_CLASS, className)}
    >
      {copied ? (
        <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="size-3.5" />
      )}
    </button>
  )

  if (!hint) return trigger

  return <Hint label={copied ? copiedLabel : label}>{trigger}</Hint>
}
