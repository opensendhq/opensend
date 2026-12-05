import { DashboardMessageTabs } from '@/components/dashboard/dashboard-message-tabs'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE, DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import { dashboardMoment } from '@/lib/dashboard-format'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Badge } from '@repo/ui/components/badge'
import { PropertyList } from '@repo/ui/components/property-list'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function DashboardReceivedEmail() {
  const api = useDashboard()
  const { id = '' } = useParams()
  const email = useQuery(api.inbound.get.queryOptions({ id }))

  if (email.isError) {
    return (
      <DashboardMissing
        eyebrow="Received email"
        description="This email could not be loaded."
        backHref={dashboardPath(DASHBOARD_SCREENS.RECEIVED)}
        onRetry={() => void email.refetch()}
      />
    )
  }

  const data = email.data

  return (
    <ShellPage
      eyebrow="Received email"
      description="Who sent it, and what it says."
      title={
        <span className="flex flex-wrap items-center gap-3">
          {data ? data.subject || 'No subject' : DASHBOARD_LOADING_TITLE}
          {data?.spam ? <Badge variant="warning">Spam</Badge> : null}
        </span>
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        <div className="bg-card rounded-surface border p-6">
          <PropertyList
            items={
              data
                ? [
                    {
                      id: 'from',
                      label: 'From',
                      value: data.fromName ? `${data.fromName} <${data.from}>` : data.from,
                    },
                    { id: 'to', label: 'To', value: data.to },
                    { id: 'id', label: 'Email ID', value: data.id, copy: data.id, mono: true },
                    { id: 'received', label: 'Received', value: dashboardMoment(data.createdAt) },
                    { id: 'domain', label: 'Domain', value: data.domain },
                    {
                      id: 'files',
                      label: 'Attachments',
                      value: data.files.length
                        ? data.files.map((file) => file.filename).join(', ')
                        : 'None',
                    },
                  ]
                : []
            }
          />
        </div>
        <DashboardMessageTabs
          subject={data?.subject ?? ''}
          html={data?.html}
          text={data?.text}
          source={data}
        />
      </div>
    </ShellPage>
  )
}
