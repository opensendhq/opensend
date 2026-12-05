import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  HOMEPAGE_PRICING_LAST,
  HOMEPAGE_PRICING_MOST,
  HOMEPAGE_PRICING_SPRING,
  HOMEPAGE_PRICING_VOLUMES,
} from '@/constants/homepage-pricing'
import { homepageCount } from '@/lib/homepage-pricing'
import type { HomepagePricingVolumeProps } from '@/types/interfaces/homepage-pricing'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { MoreLink } from '@repo/ui/components/more-link'
import { Slider } from '@repo/ui/components/slider'
import { SteadyText } from '@repo/ui/components/steady-text'
import { cn } from '@repo/ui/lib/utils'
import { useId } from 'react'

export function HomepagePricingVolume({
  step,
  summary,
  summaries,
  onStepChange,
}: HomepagePricingVolumeProps) {
  const labelId = useId()
  const emails = HOMEPAGE_PRICING_VOLUMES[step] ?? 0

  return (
    <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background grid gap-7 py-8 lg:py-10')}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <p id={labelId} className="text-foreground text-[15px] font-medium">
          {m['homepage.pricing.volumeLabel']()}
        </p>
        <p className="text-muted-foreground flex items-baseline gap-2.5 text-[13px]">
          <SteadyText
            sizers={[homepageCount(HOMEPAGE_PRICING_MOST)]}
            className="text-foreground justify-items-end text-[2rem] font-medium leading-none tracking-[-0.03em] tabular-nums"
          >
            <AnimatedNumber value={emails} springOptions={HOMEPAGE_PRICING_SPRING} />
          </SteadyText>
          {m['homepage.pricing.volumeUnit']()}
        </p>
      </div>
      <Slider
        min={0}
        max={HOMEPAGE_PRICING_LAST}
        step={1}
        value={[step]}
        onValueChange={([next]) => onStepChange(next ?? step)}
        aria-labelledby={labelId}
        thumbLabel={m['homepage.pricing.volumeLabel']()}
        thumbValueText={m['homepage.pricing.volumeValue']({ count: homepageCount(emails) })}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
        <p aria-live="polite" className="text-foreground text-[15px] font-medium tabular-nums">
          <SteadyText sizers={summaries}>{summary}</SteadyText>
        </p>
        <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
          {m['homepage.pricing.volumeMore']({ count: homepageCount(HOMEPAGE_PRICING_MOST) })}
          <MoreLink to={APP_PATHS.CONTACT}>{m['homepage.pricing.volumeContact']()}</MoreLink>
        </p>
      </div>
    </div>
  )
}
