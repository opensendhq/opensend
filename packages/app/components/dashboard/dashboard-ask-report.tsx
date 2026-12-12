import {
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'
import { Link } from 'react-router'

export function DashboardAskReport() {
  return (
    <>
      <p>
        {m['dashboard.askReport.youSent28410']()}
      </p>
      <div className="bg-card rounded-surface border p-3">
        <PropertyList
          columns={2}
          className="gap-y-3"
          items={[
            { id: 'sent', label: m['dashboard.askReport.sent'](), value: '28,410' },
            { id: 'delivered', label: m['dashboard.askReport.delivered'](), value: '99.2%' },
            { id: 'opened', label: m['dashboard.askReport.opened'](), value: '46.8%' },
            { id: 'bounced', label: m['dashboard.askReport.bounced'](), value: '0.8%' },
          ]}
        />
      </div>
      <Button asChild variant="outline" size="tiny">
        <Link
          to={dashboardPath(DASHBOARD_SCREENS.METRICS)}
          className="no-underline"
        >
          {m['dashboard.askReport.openMetrics']()}
          <ArrowRight />
        </Link>
      </Button>
    </>
  )
}
