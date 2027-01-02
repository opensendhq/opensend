import type { HomepagePricingCardProps } from '@/types/interfaces/homepage-pricing'
import { Check } from '@phosphor-icons/react'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { PlanCard } from '@repo/ui/components/plan-card'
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
  return (
    <PlanCard
      data-fit={fit || undefined}
      className={cn('sm:p-8', fit ? 'bg-card' : 'bg-background')}
      name={name}
      price={price}
      caption={caption}
      other={other}
      lines={lines}
      wide={wide}
      tag={
        tag ? (
          <span aria-hidden={!fit} className={fit ? undefined : 'invisible'}>
            <ToneTag icon={Check} size={TONE_TAG_SIZES.SM} tone={FEATURE_TONES.BLUE}>
              {tag}
            </ToneTag>
          </span>
        ) : undefined
      }
      note={
        estimate ? (
          <SteadyText sizers={estimates}>
            <AnimatedNumber value={estimate} />
          </SteadyText>
        ) : undefined
      }
      action={children}
    />
  )
}
