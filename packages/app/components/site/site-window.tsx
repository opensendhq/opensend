import type { SiteWindowProps } from '@/types/interfaces/site'
import { FigureContext } from '@repo/ui/lib/figure-context'
import { cn } from '@repo/ui/lib/utils'

export function SiteWindow({ label, title, className, children }: SiteWindowProps) {
  return (
    <div
      role="img"
      data-figure=""
      aria-label={label}
      className={cn(
        'bg-card rounded-surface shadow-raised min-w-0 overflow-hidden border',
        className,
      )}
    >
      {title ? (
        <div className="text-foreground flex min-h-11 items-center gap-2.5 border-b px-4 py-2 text-[13.5px] font-medium">
          {title}
        </div>
      ) : null}
      <div inert className="min-w-0 select-none">
        <FigureContext value>{children}</FigureContext>
      </div>
    </div>
  )
}
