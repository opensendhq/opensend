import {
  DASHBOARD_ASK_EMAIL_ID,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'
import { Link } from 'react-router'

export function DashboardAskBounce() {
  return (
    <>
      <p>
        Your most recent bounce was three hours ago. The receiving server refused the message
        because the mailbox does not exist.
      </p>
      <div className="bg-card rounded-surface border p-3">
        <PropertyList
          columns={1}
          className="gap-y-3"
          items={[
            { id: 'to', label: 'To', value: 'margaret@example.net' },
            { id: 'subject', label: 'Subject', value: 'Welcome aboard' },
            { id: 'answer', label: 'Server answer', value: '550 5.1.1 user unknown', mono: true },
          ]}
        />
      </div>
      <p>
        That is a permanent failure, so the address is now on your suppression list and will not
        be tried again.
      </p>
      <Button asChild variant="outline" size="tiny">
        <Link
          to={dashboardPath(DASHBOARD_SCREENS.EMAIL, DASHBOARD_ASK_EMAIL_ID)}
          className="no-underline"
        >
          Open the email
          <ArrowRight />
        </Link>
      </Button>
    </>
  )
}
