import type { DashboardOpenThreadProps } from '@/types/interfaces/dashboard-thread'
import { PageLink } from '@repo/ui/components/page-link'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { threadPath } from '@/lib/dashboard-threads'
import { Tray } from '@phosphor-icons/react'

export function DashboardOpenThread({ threadId, emailId }: DashboardOpenThreadProps) {
  if (!threadId) return null
  return (
    <Button asChild size="sm" variant="outline">
      <PageLink
        to={threadPath(threadId, { emailId })}
        viewTransition
        className="no-underline"
        data-demo="open-thread"
      >
        <Tray />
        {m['dashboard.thread.openThread']()}
      </PageLink>
    </Button>
  )
}
