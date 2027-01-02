import { AnimatedNumber } from '#ui/components/animated-number'
import type { PlanCardProps } from '#ui/types/interfaces/ui'
import { Check } from '@phosphor-icons/react'
import { cn } from '#ui/lib/utils'

export function PlanCard({
  name,
  tag,
  price,
  caption,
  other,
  note,
  lines,
  action,
  actionFirst = false,
  wide = false,
  className,
  ...props
}: PlanCardProps) {
  const list = (
    <ul className={cn('grid content-start gap-2.5', wide ? 'max-sm:mt-6' : 'mt-6')}>
      {lines.map((line) => (
        <li key={line} className="text-foreground flex gap-2.5 text-[13.5px] leading-5">
          <Check aria-hidden className="text-muted-foreground mt-0.5 size-4 shrink-0" />
          {line}
        </li>
      ))}
    </ul>
  )

  return (
    <div className={cn('flex min-w-0 flex-col p-6', className)} {...props}>
      <p className="text-muted-foreground flex min-h-6 items-center justify-between gap-3 text-[13px] font-medium">
        {name}
        {tag}
      </p>
      <div className={cn('mt-4', wide && 'grid gap-x-8 sm:grid-cols-2')}>
        <div>
          <p className="text-foreground text-[2rem] font-medium leading-none tracking-[-0.03em] tabular-nums">
            <AnimatedNumber value={price} />
          </p>
          <p className={cn('text-muted-foreground mt-2 text-[13px] leading-5', !wide && 'min-h-10')}>
            {caption}
            {other ? (
              <span className="text-foreground block">
                <AnimatedNumber value={other} />
              </span>
            ) : null}
          </p>
        </div>
        {wide ? list : null}
      </div>
      {actionFirst ? <div className="mt-5 flex">{action}</div> : null}
      {note ? (
        <p className="text-foreground mt-5 border-t pt-4 text-[13px] leading-5 tabular-nums">
          {note}
        </p>
      ) : null}
      {wide ? null : list}
      {actionFirst ? null : <div className="mt-auto flex pt-8">{action}</div>}
    </div>
  )
}
