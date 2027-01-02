import { getLocale } from '@repo/messages/paraglide/runtime'
import type { DashboardInboxTitleProps } from '@/types/interfaces/dashboard-inboxes'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export function DashboardInboxTitle({
  name,
  unread,
  receiving,
  forwarding,
}: DashboardInboxTitleProps) {
  return (
    <span className="flex flex-wrap items-center gap-3 [overflow-wrap:anywhere]">
      {name}
      {unread > 0 ? (
        <Badge variant="info" data-demo="inbox-unread">
          <AnimatedNumber
            value={m['dashboard.inbox.unread']({ count: unread.toLocaleString(getLocale()) })}
          />
        </Badge>
      ) : null}
      {receiving ? null : (
        <Badge variant="warning">
          {forwarding ? m['dashboard.inbox.waiting']() : m['dashboard.inbox.notReceiving']()}
        </Badge>
      )}
    </span>
  )
}
