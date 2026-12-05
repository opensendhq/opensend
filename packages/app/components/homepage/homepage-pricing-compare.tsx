import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  HOMEPAGE_COMPARE_HOST,
  HOMEPAGE_COMPARE_RIVALS,
  HOMEPAGE_COMPARE_TRAIL,
} from '@/constants/homepage-compare'
import { HOMEPAGE_PRICING_VOLUMES } from '@/constants/homepage-pricing'
import {
  homepageCompareAside,
  homepageCompareBasis,
  homepageCompareDate,
  homepageCompareVerdict,
  homepageCompared,
} from '@/lib/homepage-compare'
import type { HomepageCompareProps } from '@/types/interfaces/homepage-compare'
import { m } from '@repo/messages/paraglide/messages'
import { SteadyText } from '@repo/ui/components/steady-text'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingCompare({ emails }: HomepageCompareProps) {
  return (
    <div className="bg-border grid gap-px lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,3fr)]">
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-7 lg:pr-8')}>
        <p className={cn(STRIP_LABEL_CLASS, 'text-foreground')}>
          {m['homepage.pricing.compareLabel']()}
        </p>
        <p className="text-muted-foreground mt-2 text-[13px] leading-5">
          {m['homepage.pricing.compareNote']({ date: homepageCompareDate() })}
        </p>
      </div>
      {HOMEPAGE_COMPARE_RIVALS.map((rival) => {
        const compared = homepageCompared(rival, emails)
        const every = HOMEPAGE_PRICING_VOLUMES.map((volume) => homepageCompared(rival, volume))

        return (
          <div
            key={rival.id}
            aria-live="polite"
            className="bg-background min-w-0 px-6 py-7 sm:px-10 lg:px-8"
          >
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-muted-foreground text-[13px] font-medium">{rival.name}</span>
              <a
                href={rival.source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground text-xs transition-hover"
              >
                {rival.source.replace(HOMEPAGE_COMPARE_HOST, '').replace(HOMEPAGE_COMPARE_TRAIL, '')}
              </a>
            </p>
            <p className="text-foreground mt-3 text-[1.5rem] font-medium leading-8 tracking-[-0.02em] tabular-nums">
              <SteadyText sizers={every.map(homepageCompareVerdict)}>
                {homepageCompareVerdict(compared)}
              </SteadyText>
            </p>
            <p className="text-muted-foreground mt-1.5 text-[13px] leading-5 tabular-nums">
              <SteadyText sizers={every.map(homepageCompareBasis)}>
                {homepageCompareBasis(compared)}
              </SteadyText>
            </p>
            <p className="text-muted-foreground mt-1 text-[13px] leading-5 tabular-nums">
              <SteadyText sizers={every.map(homepageCompareAside)}>
                {homepageCompareAside(compared)}
              </SteadyText>
            </p>
          </div>
        )
      })}
    </div>
  )
}
