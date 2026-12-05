import {
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'
import { Link } from 'react-router'

export function DashboardAskReport() {
  return (
    <>
      <p>
        You sent 28,410 emails in the last seven days, 12% more than the week before. Tuesday was
        the busiest day.
      </p>
      <div className="bg-card rounded-surface border p-3">
        <PropertyList
          columns={2}
          className="gap-y-3"
          items={[
            { id: 'sent', label: 'Sent', value: '28,410' },
            { id: 'delivered', label: 'Delivered', value: '99.2%' },
            { id: 'opened', label: 'Opened', value: '46.8%' },
            { id: 'bounced', label: 'Bounced', value: '0.8%' },
          ]}
        />
      </div>
      <Button asChild variant="outline" size="tiny">
        <Link
          to={dashboardPath(DASHBOARD_SCREENS.METRICS)}
          className="no-underline"
        >
          Open metrics
          <ArrowRight />
        </Link>
      </Button>
    </>
  )
}
