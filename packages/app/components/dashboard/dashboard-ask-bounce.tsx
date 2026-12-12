import {
  DASHBOARD_ASK_EMAIL_ID,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'
import { Link } from 'react-router'

export function DashboardAskBounce() {
  return (
    <>
      <p>
        {m['dashboard.askBounce.yourMostRecentBounce']()}
      </p>
      <div className="bg-card rounded-surface border p-3">
        <PropertyList
          columns={1}
          className="gap-y-3"
          items={[
            { id: 'to', label: m['dashboard.askBounce.to'](), value: m['dashboard.askBounce.margaretExampleNet']() },
            { id: 'subject', label: m['dashboard.askBounce.subject'](), value: m['dashboard.askBounce.welcomeAboard']() },
            { id: 'answer', label: m['dashboard.askBounce.serverAnswer'](), value: '550 5.1.1 user unknown', mono: true },
          ]}
        />
      </div>
      <p>
        {m['dashboard.askBounce.thatIsAPermanent']()}
      </p>
      <Button asChild variant="outline" size="tiny">
        <Link
          to={dashboardPath(DASHBOARD_SCREENS.EMAIL, DASHBOARD_ASK_EMAIL_ID)}
          className="no-underline"
        >
          {m['dashboard.askBounce.openTheEmail']()}
          <ArrowRight />
        </Link>
      </Button>
    </>
  )
}
