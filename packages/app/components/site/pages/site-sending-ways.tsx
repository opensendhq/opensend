import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_SELF_HOST_PAIR_CLASS } from '@/constants/site-self-host'
import {
  SITE_SENDING_WAYS,
  siteSendingWayLabel,
  siteSendingWayOut,
} from '@/constants/site-sending'
import { ArrowRight, CheckCircle } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { StripCard } from '@repo/ui/components/strip-card'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteSendingWays() {
  return (
    <ul className={cn(HOMEPAGE_INSET_CLASS, SITE_SELF_HOST_PAIR_CLASS)}>
      {SITE_SENDING_WAYS.map((way) => {
        const out = siteSendingWayOut(way)
        const Mark = way.icon

        return (
          <li key={way.id} className="grid min-w-0">
            <StripCard
              ticks
              tone={out ? undefined : FEATURE_TONES.NEUTRAL}
              label={siteSendingWayLabel(way)}
              mark={out ? <CheckCircle aria-hidden /> : <Mark aria-hidden />}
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
                  {m['site.selfHost.wayPlatformLink']({ platform: way.name() })}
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
