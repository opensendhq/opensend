import { SiteState } from '@/components/site/site-state'
import { SITE_STATE_OFFLINE } from '@/constants/site-state'
import type { SiteOfflineProps } from '@/types/interfaces/site'
import { ArrowClockwise, PlugsConnected, Pulse } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { Link } from 'react-router'

export function SiteOffline({ onRetry }: SiteOfflineProps) {
  return (
    <SiteState
      code={SITE_STATE_OFFLINE}
      icon={PlugsConnected}
      tone={FEATURE_TONES.VIOLET}
      label={m['site.state.offlineLabel']()}
      lead={m['site.state.offlineLead']()}
      rest={m['site.state.offlineRest']()}
    >
      <Button type="button" size="lg" onClick={onRetry}>
        <ArrowClockwise />
        {m['site.state.retry']()}
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link to={APP_PATHS.STATUS} className="no-underline">
          <Pulse />
          {m['site.state.status']()}
        </Link>
      </Button>
    </SiteState>
  )
}
