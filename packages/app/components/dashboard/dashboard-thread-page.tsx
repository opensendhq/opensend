import type { DashboardThreadPageProps } from '@/types/interfaces/dashboard-thread'
import { DashboardInboxCrumbs } from '@/components/dashboard/dashboard-inbox-crumbs'
import { DashboardThreadView } from '@/components/dashboard/dashboard-thread-view'
import { useDashboardThreadEmails } from '@/hooks/use-dashboard-thread-emails'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DASHBOARD_THREAD_PARAMS } from '@/constants/dashboard-threads'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { useDashboardMembers } from '@/hooks/use-dashboard-members'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { useDashboardThread } from '@/hooks/use-dashboard-thread'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { useSearchParams } from 'react-router'

export function DashboardThreadPage({ id }: DashboardThreadPageProps) {
  const [params] = useSearchParams()
  const { thread, inbox } = useDashboardThread(id)
  const emails = useDashboardThreadEmails(
    id,
    thread.data?.emails ?? 0,
    params.has(DASHBOARD_THREAD_PARAMS.EMAIL),
  )
  useDashboardMembers()

  if (thread.data) {
    return <DashboardThreadView thread={thread.data} inbox={inbox.data} emails={emails} />
  }

  if (thread.isError) {
    return (
      <DashboardMissing
        eyebrow={m['dashboard.thread.eyebrow']()}
        description={m['dashboard.thread.notLoaded']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.INBOXES)}
        onRetry={() => void thread.refetch()}
      />
    )
  }

  return (
    <DashboardInboxCrumbs inbox={undefined}>
      <ShellPage
        eyebrow={m['dashboard.thread.eyebrow']()}
        title={DASHBOARD_LOADING_TITLE()}
        description={m['dashboard.thread.description']()}
      >
        <div
          aria-busy
          className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
          data-demo="thread-loading"
        >
          <div className="grid gap-3">
            <Skeleton className="rounded-surface h-16 w-full" />
            <Skeleton className="rounded-surface h-64 w-full" />
          </div>
          <Skeleton className="rounded-surface h-64 w-full" />
        </div>
      </ShellPage>
    </DashboardInboxCrumbs>
  )
}
