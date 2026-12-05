import { cn } from '#ui/lib/utils'

export const filterTriggerClass = (className?: string) =>
  cn(
    'on-panel text-muted-foreground hover:text-foreground flex h-9 shrink-0 items-center gap-1.5 ds:border-input rounded-control border px-3 text-support transition-hover ds:text-sm hover:bg-[var(--glass-fill)] disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50',
    className,
  )
