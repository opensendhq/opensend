import { cn } from '#ui/lib/utils'
import type { SteadyTextProps } from '#ui/types/interfaces/ui'

export function SteadyText({ sizers, className, children }: SteadyTextProps) {
  return (
    <span className={cn('grid', className)}>
      {[...new Set(sizers)].map((text) => (
        <span key={text} aria-hidden className="invisible col-start-1 row-start-1">
          {text}
        </span>
      ))}
      <span className="col-start-1 row-start-1">{children}</span>
    </span>
  )
}
