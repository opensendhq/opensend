import type { HomepagePricingCardProps } from '@/types/interfaces/homepage-pricing'
import { Check } from '@phosphor-icons/react'
import { SteadyText } from '@repo/ui/components/steady-text'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { FEATURE_TONES, TONE_TAG_SIZES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingCard({
  name,
  price,
  caption,
  lines,
  tag,
  estimate,
  estimates = [],
  fit = false,
  children,
}: HomepagePricingCardProps) {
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
      <p className="text-foreground mt-4 text-[2rem] font-medium leading-none tracking-[-0.03em] tabular-nums">
        {price}
      </p>
      <p className="text-muted-foreground mt-2 min-h-10 text-[13px] leading-5">{caption}</p>
      {estimate ? (
        <p className="text-foreground mt-5 border-t pt-4 text-[13px] leading-5 tabular-nums">
          <SteadyText sizers={estimates}>{estimate}</SteadyText>
        </p>
      ) : null}
      <ul className="mt-6 grid gap-2.5">
        {lines.map((line) => (
          <li key={line} className="text-foreground flex gap-2.5 text-[13.5px] leading-5">
            <Check className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            {line}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex pt-8">{children}</div>
    </div>
  )
}
