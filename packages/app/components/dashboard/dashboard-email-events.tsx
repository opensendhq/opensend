import {
  DASHBOARD_EMAIL_EVENTS_DESCRIPTION,
  DASHBOARD_EMAIL_EVENTS_TITLE,
} from '@/constants/dashboard-mail-copy'
import type { DashboardEmailEventsProps } from '@/types/interfaces/dashboard-lists'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Timeline } from '@repo/ui/components/timeline'

export function DashboardEmailEvents({ items }: DashboardEmailEventsProps) {
  return (
    <div data-demo="email-events">
      <SectionHeading
        title={DASHBOARD_EMAIL_EVENTS_TITLE()}
        description={DASHBOARD_EMAIL_EVENTS_DESCRIPTION()}
      />
      <div className="bg-card rounded-surface border p-5">
        <Timeline items={items} />
      </div>
    </div>
  )
}
