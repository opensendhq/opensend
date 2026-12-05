import type { ScopeChipProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'

export function ScopeChip({ scope, struck, className }: ScopeChipProps) {
  return (
    <span
      className={cn(
        'text-muted-foreground border-foreground/25 shrink-0 rounded border bg-transparent px-1.5 py-0.5 font-mono text-[10.5px]',
        struck && 'line-through',
        className,
      )}
    >
      {scope}
    </span>
  )
}
