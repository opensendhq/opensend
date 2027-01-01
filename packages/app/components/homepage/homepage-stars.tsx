import { HOMEPAGE_STARS_ROOM } from '@/constants/homepage'
import { useHomepageStars } from '@/hooks/use-homepage-stars'
import { homepageStarsLabel } from '@/lib/homepage-stars'
import type { HomepageStarsProps } from '@/types/interfaces/homepage'
import { Star } from '@phosphor-icons/react'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { cn } from '@repo/ui/lib/utils'

export function HomepageStars({ className }: HomepageStarsProps) {
  const stars = useHomepageStars()

  return (
    <span aria-hidden className={cn('inline-flex items-center gap-1 tabular-nums', className)}>
      <Star className="size-3.5 shrink-0 opacity-80" />
      {stars === null ? HOMEPAGE_STARS_ROOM : <AnimatedNumber value={homepageStarsLabel(stars)} />}
    </span>
  )
}
