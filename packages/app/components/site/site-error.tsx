import { SiteState } from '@/components/site/site-state'
import { SITE_STATE_ERROR } from '@/constants/site-state'
import { ArrowClockwise, House, WarningCircle } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { Link } from 'react-router'

export function SiteError() {
  return (
    <SiteState
      code={SITE_STATE_ERROR}
      icon={WarningCircle}
      tone={FEATURE_TONES.AMBER}
      label={m['site.state.errorLabel']()}
      lead={m['site.state.errorLead']()}
      rest={m['site.state.errorRest']()}
    >
      <Button type="button" size="lg" onClick={() => window.location.reload()}>
        <ArrowClockwise />
        {m['site.state.reload']()}
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link to={APP_PATHS.HOME} className="no-underline">
          <House />
          {m['site.state.home']()}
        </Link>
      </Button>
    </SiteState>
  )
}
