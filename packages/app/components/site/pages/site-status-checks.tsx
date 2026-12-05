import {
  SITE_STATUS_CHECKS_MAX,
  SITE_STATUS_EMPTY_CLASS,
  SITE_STATUS_PENDING_CLASS,
  SITE_STATUS_SQUARE_CLASS,
  SITE_STATUS_STRIP_CLASS,
  siteStatusCheckLabel,
} from '@/constants/site-status'
import type { SiteStatusChecksProps } from '@/types/interfaces/site-status'
import { m } from '@repo/messages/paraglide/messages'
import { STATUS_TONE_DOTS } from '@repo/ui/constants/status'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { cn } from '@repo/ui/lib/utils'

export function SiteStatusChecks({ checks, checking }: SiteStatusChecksProps) {
  const still = useStillMotion()
  const pending = checking && checks.length < SITE_STATUS_CHECKS_MAX
  const spare = Math.max(0, SITE_STATUS_CHECKS_MAX - checks.length - (pending ? 1 : 0))

  return (
    <ol aria-label={m['site.status.checksLabel']()} className={SITE_STATUS_STRIP_CLASS}>
      {checks.map((check) => (
        <li
          key={check.id}
          title={siteStatusCheckLabel(check)}
          className={cn(
            SITE_STATUS_SQUARE_CLASS,
            STATUS_TONE_DOTS[check.ok ? STATUS_TONES.GOOD : STATUS_TONES.BAD],
          )}
        >
          <span className="sr-only">{siteStatusCheckLabel(check)}</span>
        </li>
      ))}
      {pending ? (
        <li
          className={cn(
            SITE_STATUS_SQUARE_CLASS,
            SITE_STATUS_PENDING_CLASS,
            still ? null : 'animate-pulse',
          )}
        >
          <span className="sr-only">{m['site.status.checkPending']()}</span>
        </li>
      ) : null}
      {Array.from({ length: spare }, (_, slot) => (
        <li
          key={slot}
          aria-hidden
          className={cn(SITE_STATUS_SQUARE_CLASS, SITE_STATUS_EMPTY_CLASS)}
        />
      ))}
    </ol>
  )
}
