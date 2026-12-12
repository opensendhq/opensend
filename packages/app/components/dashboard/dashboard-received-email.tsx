import { DashboardFactsCard } from '@/components/dashboard/dashboard-facts-card'
import { DashboardMessageTabs } from '@/components/dashboard/dashboard-message-tabs'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DashboardReceivedFiles } from '@/components/dashboard/dashboard-received-files'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_LOADING_TITLE, DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import {
  DASHBOARD_RECEIVED_EMAIL_DESCRIPTION,
  DASHBOARD_RECEIVED_EMAIL_EYEBROW,
} from '@/constants/dashboard-mail-copy'
import { dashboardMoment } from '@/lib/dashboard-format'
import { receivedPace } from '@/lib/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Badge } from '@repo/ui/components/badge'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function DashboardReceivedEmail() {
  const api = useDashboard()
  const { id = '' } = useParams()
  const email = useQuery(
    api.inbound.get.queryOptions(
      { id },
      {
        refetchInterval: (query) =>
          receivedPace(query.state.data?.files.map((file) => file.state) ?? []),
      },
    ),
  )

  if (email.isError) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_RECEIVED_EMAIL_EYEBROW}
        description="This email could not be loaded."
        backHref={dashboardPath(DASHBOARD_SCREENS.RECEIVED)}
        onRetry={() => void email.refetch()}
      />
    )
  }

  const data = email.data

  return (
    <ShellPage
      eyebrow={DASHBOARD_RECEIVED_EMAIL_EYEBROW}
      description={DASHBOARD_RECEIVED_EMAIL_DESCRIPTION}
      title={
        <span className="flex flex-wrap items-center gap-3">
          {data ? data.subject || 'No subject' : DASHBOARD_LOADING_TITLE}
          {data?.spam ? <Badge variant="warning">Spam</Badge> : null}
        </span>
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        <div data-demo="received-facts">
          <DashboardFactsCard
            items={
              data
                ? [
                    {
                      id: 'from',
                      label: 'From',
                      value: data.fromName ? `${data.fromName} <${data.from}>` : data.from,
                    },
                    { id: 'to', label: 'To', value: data.to },
                    { id: 'id', label: 'Email ID', value: data.id, copy: data.id, field: true },
                    { id: 'received', label: 'Received', value: dashboardMoment(data.createdAt) },
                    { id: 'domain', label: 'Domain', value: data.domain },
                  ]
                : []
            }
          />
        </div>
        <DashboardReceivedFiles emailId={id} files={data?.files} loading={email.isPending} />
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
