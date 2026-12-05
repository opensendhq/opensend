import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { HomepageFactsProps } from '@/types/interfaces/homepage'
import { StripCard } from '@repo/ui/components/strip-card'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFactCards({ facts, className }: HomepageFactsProps) {
  return (
    <ul
      className={cn(
        HOMEPAGE_INSET_CLASS,
        'bg-background grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:py-12',
        className,
      )}
    >
      {facts.map((fact) => {
        const Mark = fact.icon

        return (
          <li key={fact.id} className="grid min-w-0">
            <StripCard label={fact.title()} mark={<Mark aria-hidden />} ticks>
              {fact.line()}
            </StripCard>
          </li>
        )
      })}
    </ul>
  )
}
