import type { HomepagePricingCardProps } from '@/types/interfaces/homepage-pricing'
import { Check } from '@phosphor-icons/react'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { SteadyText } from '@repo/ui/components/steady-text'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { FEATURE_TONES, TONE_TAG_SIZES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingCard({
  name,
  price,
  caption,
  other,
  lines,
  tag,
  estimate,
  estimates = [],
  fit = false,
  wide = false,
  children,
}: HomepagePricingCardProps) {
  const list = (
    <ul className={cn('grid content-start gap-2.5', wide ? 'max-sm:mt-6' : 'mt-6')}>
      {lines.map((line) => (
        <li key={line} className="text-foreground flex gap-2.5 text-[13.5px] leading-5">
          <Check className="text-muted-foreground mt-0.5 size-4 shrink-0" />
          {line}
        </li>
      ))}
    </ul>
  )

  return (
    <div
      data-fit={fit || undefined}
      className={cn('flex min-w-0 flex-col p-6 sm:p-8', fit ? 'bg-card' : 'bg-background')}
    >
      <p className="text-muted-foreground flex min-h-6 items-center justify-between gap-3 text-[13px] font-medium">
        {name}
        {tag ? (
          <span aria-hidden={!fit} className={fit ? undefined : 'invisible'}>
            <ToneTag icon={Check} size={TONE_TAG_SIZES.SM} tone={FEATURE_TONES.BLUE}>
              {tag}
            </ToneTag>
          </span>
        ) : null}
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
      {estimate ? (
        <p className="text-foreground mt-5 border-t pt-4 text-[13px] leading-5 tabular-nums">
          <SteadyText sizers={estimates}>
            <AnimatedNumber value={estimate} />
          </SteadyText>
        </p>
      ) : null}
      {wide ? null : list}
      <div className="mt-auto flex pt-8">{children}</div>
    </div>
  )
}
