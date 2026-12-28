import type { DashboardThreadPeopleProps } from '@/types/interfaces/dashboard-threads'
import { DashboardThreadSubject } from '@/components/dashboard/dashboard-thread-subject'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function DashboardThreadPeople({ thread }: DashboardThreadPeopleProps) {
  return (
    <span className="grid grid-cols-1 gap-0.5">
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className={cn(
            'size-1.5 shrink-0 rounded-full',
            thread.unread ? 'bg-foreground' : 'bg-transparent',
          )}
        />
        <span className={cn('truncate', thread.unread ? 'font-semibold' : 'font-normal')}>
          {thread.people}
        </span>
        {thread.emails > 1 ? (
          <span className="text-muted-foreground shrink-0 font-normal tabular-nums">
            <AnimatedNumber value={thread.emails} />
          </span>
        ) : null}
        {thread.drafts > 0 ? (
          <span className="text-muted-foreground shrink-0 font-normal">
            {m['dashboard.threads.hasDraft']()}
          </span>
        ) : null}
        <span className="text-muted-foreground text-caption ml-auto shrink-0 pl-2 font-normal @md:hidden">
          {thread.active}
        </span>
      </span>
      <span className="text-muted-foreground pl-3.5 font-normal @lg:hidden">
        <DashboardThreadSubject thread={thread} />
      </span>
    </span>
  )
}
