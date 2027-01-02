import {
  HOMEPAGE_BAND_CELL_CLASS,
  HOMEPAGE_BAND_CELLS_CLASS,
  HOMEPAGE_BAND_TILE_CLASS,
} from '@/constants/homepage'
import type { HomepageFactsProps } from '@/types/interfaces/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function HomepageBandFacts({ facts, className }: HomepageFactsProps) {
  return (
    <Reveal as="ul" data-cascade="deep" className={cn(HOMEPAGE_BAND_CELLS_CLASS, className)}>
      {facts.map((fact) => {
        const Mark = fact.icon

        return (
          <li key={fact.id} className={HOMEPAGE_BAND_CELL_CLASS}>
            <span aria-hidden className={HOMEPAGE_BAND_TILE_CLASS}>
              <Mark weight="bold" />
            </span>
            <p className="mt-4 text-[19px] font-medium leading-6 tracking-[-0.02em]">
              {fact.title()}
            </p>
            <p className="mt-1.5 text-[14px] leading-[1.5] opacity-85 dark:opacity-95">{fact.line()}</p>
          </li>
        )
      })}
    </Reveal>
  )
}
