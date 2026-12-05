import { TIMELINE_DOT_CLASSES, TIMELINE_TONES } from '#ui/constants/shell'
import { cn } from '#ui/lib/utils'
import type { TimelineProps } from '#ui/types/interfaces/shell'

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn('flex flex-col', className)}>
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
          {index < items.length - 1 ? (
            <span aria-hidden className="bg-border absolute bottom-0.5 left-1 top-[18px] w-px" />
          ) : null}
          <span
            aria-hidden
            className={cn(
              'mt-1.5 size-[9px] shrink-0 rounded-full',
              TIMELINE_DOT_CLASSES[item.tone ?? TIMELINE_TONES.NEUTRAL],
            )}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-medium">{item.title}</p>
              <time className="text-muted-foreground font-mono text-xs tabular-nums">
                {item.time}
              </time>
            </div>
            {item.description ? (
              <p className="text-muted-foreground mt-0.5 text-support leading-5">{item.description}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
