import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_SELF_HOST_PAIR_CLASS, SITE_SELF_HOST_WAYS_CLASSES } from '@/constants/site-self-host'
import {
  SITE_SENDING_WAYS,
  siteSendingWayLabel,
  siteSendingWayLink,
  siteSendingWayOut,
} from '@/constants/site-sending'
import type { SiteSendingWaysProps } from '@/types/interfaces/site-sending'
import { ArrowRight } from '@phosphor-icons/react'
import { StripCard } from '@repo/ui/components/strip-card'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteSendingWays({ ways = SITE_SENDING_WAYS }: SiteSendingWaysProps) {
  return (
    <ul
      className={cn(
        HOMEPAGE_INSET_CLASS,
        SITE_SELF_HOST_WAYS_CLASSES[ways.length] ?? SITE_SELF_HOST_PAIR_CLASS,
      )}
    >
      {ways.map((way) => {
        const out = siteSendingWayOut(way)
        const Mark = way.icon

        return (
          <li key={way.id} className="grid min-w-0">
            <StripCard
              ticks
              tone={out ? undefined : FEATURE_TONES.NEUTRAL}
              label={siteSendingWayLabel(way)}
              mark={<Mark aria-hidden />}
              title={way.title()}
            >
              <p>{way.line()}</p>
              {way.to ? (
                <Link
                  to={way.to}
                  className={cn(
                    'text-foreground group mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium',
                    EASED_UNDERLINE_CLASS,
                  )}
                >
                  {siteSendingWayLink(way)}
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 transition-hover motion-safe:group-hover:translate-x-0.5"
                  />
                </Link>
              ) : null}
            </StripCard>
          </li>
        )
      })}
    </ul>
  )
}
