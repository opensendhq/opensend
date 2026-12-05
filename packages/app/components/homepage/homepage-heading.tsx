import {
  HOMEPAGE_HEADING_CLASS,
  HOMEPAGE_HEADING_TAG,
  HOMEPAGE_LEDE_CLASS,
} from '@/constants/homepage'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import type { HomepageHeadingProps } from '@/types/interfaces/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'

export function HomepageHeading({
  lead,
  rest,
  as = HOMEPAGE_HEADING_TAG,
  className,
}: HomepageHeadingProps) {
  const banded = use(HomepageInvertedContext)

  return (
    <div className={cn('min-w-0', className)}>
      <Reveal
        as={as}
        className={cn(HOMEPAGE_HEADING_CLASS, 'text-balance', banded ? null : 'text-foreground')}
      >
        {lead}
      </Reveal>
      {rest ? (
        <Reveal
          as="p"
          delay={0.06}
          className={cn(
            HOMEPAGE_LEDE_CLASS,
            'mt-4 max-w-[46ch] text-pretty',
            banded && 'text-current opacity-80',
          )}
        >
          {rest}
        </Reveal>
      ) : null}
    </div>
  )
}
