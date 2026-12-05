import type { SiteCardProps } from '@/types/interfaces/site'
import { cn } from '@repo/ui/lib/utils'

export function SiteCard({ icon: Mark, title, className, children }: SiteCardProps) {
  return (
    <div
      className={cn(
        'bg-card text-foreground rounded-surface shadow-raised min-w-0 overflow-hidden border',
        className,
      )}
    >
      <p className="flex min-h-11 items-center gap-2.5 border-b px-5 py-2 text-[13.5px] font-medium">
        <Mark aria-hidden className="text-muted-foreground size-4 shrink-0" />
        {title}
      </p>
      <div className="min-w-0 p-5 sm:p-6">{children}</div>
    </div>
  )
}
