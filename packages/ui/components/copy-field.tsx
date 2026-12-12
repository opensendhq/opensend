import type { CopyFieldProps } from '#ui/types/interfaces/ui'
import { CopyButton } from '#ui/components/copy-button'
import { Input } from '#ui/components/input'
import { cva } from 'class-variance-authority'
import { useId } from 'react'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'

export const copyFieldVariants = cva('group/copy flex', {
  variants: {
    variant: {
      boxed: 'bg-muted/50 items-start gap-2 rounded-lg border p-3',
      row: 'items-start gap-3 py-3',
      field: 'relative min-w-0 items-center',
    },
  },
  defaultVariants: { variant: 'boxed' },
})

const copyControlVariants = cva('shrink-0', {
  variants: {
    variant: {
      boxed: 'border-border bg-card hover:bg-accent border',
      row: '-mt-1',
      field: 'absolute right-1',
    },
  },
  defaultVariants: { variant: 'boxed' },
})

export function CopyField({
  value,
  name,
  copyLabel,
  copiedLabel,
  variant,
  className,
  reveal,
  onCopied,
}: CopyFieldProps) {
  const buttonId = useId()

  if (variant === 'field') {
    return (
      <div className={cn(copyFieldVariants({ variant }), className)}>
        <label htmlFor={buttonId} className="min-w-0 flex-1 cursor-pointer">
          <Input
            readOnly
            disabled
            tabIndex={-1}
            value={value}
            aria-label={name}
            className="bg-muted/50 text-muted-foreground group-hover/copy:text-foreground pointer-events-none truncate pr-9 caret-transparent transition-hover ds:disabled:opacity-100"
          />
        </label>
        <CopyButton
          id={buttonId}
          value={value}
          label={copyLabel ?? m['app.copyField.copy']({ name })}
          copiedLabel={copiedLabel}
          reveal={reveal ?? false}
          onCopied={onCopied}
          className={cn(copyControlVariants({ variant }))}
        />
      </div>
    )
  }

  return (
    <div className={cn(copyFieldVariants({ variant }), className)}>
      {variant === 'row' && (
        <span className="text-muted-foreground w-14 shrink-0 pt-1 text-[11px] uppercase tracking-[0.1em]">
          {name}
        </span>
      )}
      <code className="text-foreground min-w-0 flex-1 select-text break-all py-1 font-mono text-caption leading-relaxed">
        {value}
      </code>
      <CopyButton
        value={value}
        label={copyLabel ?? m['app.copyField.copy']({ name })}
        copiedLabel={copiedLabel}
        reveal={reveal}
        onCopied={onCopied}
        className={cn(copyControlVariants({ variant }))}
      />
    </div>
  )
}
