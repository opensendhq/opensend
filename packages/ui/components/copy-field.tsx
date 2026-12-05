import type { CopyFieldProps } from '#ui/types/interfaces/ui'
import { CopyButton } from '#ui/components/copy-button'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'

export const copyFieldVariants = cva('group/copy flex items-start', {
  variants: {
    variant: {
      boxed: 'bg-muted/50 gap-2 rounded-lg border p-3',
      row: 'gap-3 py-3',
    },
  },
  defaultVariants: { variant: 'boxed' },
})

const copyControlVariants = cva('shrink-0', {
  variants: {
    variant: {
      boxed: 'border-border bg-card hover:bg-accent border',
      row: '-mt-1',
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
  onCopied,
}: CopyFieldProps) {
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
        label={copyLabel ?? `Copy ${name}`}
        copiedLabel={copiedLabel}
        onCopied={onCopied}
        className={cn(copyControlVariants({ variant }))}
      />
    </div>
  )
}
