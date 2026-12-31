import { UsageMeter } from '#ui/components/usage-meter'
import { PLAN_USAGE_VISIBLE } from '#ui/constants/plan-usage'
import { cn } from '#ui/lib/utils'
import type { PlanUsageItem, PlanUsageProps } from '#ui/types/interfaces/plan-usage'
import { CaretDown } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router'

const shareOf = (item: PlanUsageItem) => (item.limit > 0 ? item.used / item.limit : 0)

export function PlanUsage({
  plan,
  href,
  items,
  visible = PLAN_USAGE_VISIBLE,
  moreLabel,
  lessLabel,
  caption,
  className,
}: PlanUsageProps) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const closest = [...items].sort((a, b) => shareOf(b) - shareOf(a)).slice(0, visible)
  const shown = open ? items : items.filter((item) => closest.includes(item))
  const folded = items.length > closest.length && Boolean(moreLabel) && Boolean(lessLabel)

  return (
    <section
      aria-label={plan}
      className={cn(
        'rounded-lg border p-3',
        href && 'hover:bg-accent relative transition-hover',
        className,
      )}
    >
      <p className="text-foreground min-w-0 truncate text-sm font-medium leading-5">
        {href ? (
          <Link
            to={href}
            viewTransition
            className="focus-visible:after:ring-ring text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2"
          >
            {plan}
          </Link>
        ) : (
          plan
        )}
      </p>
      <ul id={listId} className="mt-2.5 grid gap-2.5">
        {shown.map((item) => (
          <li key={item.id}>
            <UsageMeter
              label={item.label}
              used={item.used}
              limit={item.limit}
              goesOn={item.goesOn}
              format={item.format}
              className="gap-1"
            />
          </li>
        ))}
      </ul>
      {folded ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((current) => !current)}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring relative -mx-1 mt-2 flex w-[calc(100%+0.5rem)] cursor-pointer items-center justify-between rounded px-1 py-0.5 text-xs outline-none focus-visible:ring-2"
        >
          {open ? lessLabel : moreLabel}
          <CaretDown
            aria-hidden
            className={cn('size-3 transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
      ) : null}
      {caption ? <p className="text-muted-foreground mt-2 text-xs leading-4">{caption}</p> : null}
    </section>
  )
}
