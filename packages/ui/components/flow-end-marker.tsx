import type { FlowEndMarkerProps } from '#ui/types/interfaces/flow'
import { cn } from '#ui/lib/utils'

export function FlowEndMarker({ label, className }: FlowEndMarkerProps) {
  return (
    <div
      className={cn(
        'bg-background text-muted-foreground flex h-full w-full select-none items-center justify-center gap-1.5 rounded-full border border-dashed text-[11px] font-medium',
        className,
      )}
    >
      <span aria-hidden className="bg-muted-foreground/60 size-1.5 rounded-full" />
      {label}
    </div>
  )
}
