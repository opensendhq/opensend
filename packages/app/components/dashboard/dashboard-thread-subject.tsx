import type { DashboardThreadPeopleProps } from '@/types/interfaces/dashboard-threads'
import { DashboardLabelChip } from '@/components/dashboard/dashboard-label-chip'
import { DASHBOARD_THREAD_LABELS_SHOWN } from '@/constants/dashboard-threads'
import { m } from '@repo/messages/paraglide/messages'
import { Paperclip } from '@phosphor-icons/react'
import { Hint } from '@repo/ui/components/hint'
import { cn } from '@repo/ui/lib/utils'

export function DashboardThreadSubject({ thread }: DashboardThreadPeopleProps) {
  const hidden = thread.labels.slice(DASHBOARD_THREAD_LABELS_SHOWN)

  return (
    <span className="flex min-w-0 items-center gap-2">
      {thread.labels.slice(0, DASHBOARD_THREAD_LABELS_SHOWN).map((label) => (
        <span key={label.id} className="hidden shrink-0 @2xl:inline-flex">
          <DashboardLabelChip label={label} />
        </span>
      ))}
      {hidden.length > 0 ? (
        <Hint label={hidden.map(({ name }) => name).join(', ')}>
          <span className="text-caption hidden shrink-0 tabular-nums @2xl:inline">
            {m['dashboard.threads.moreLabels']({ count: hidden.length })}
          </span>
        </Hint>
      ) : null}
      <span className="min-w-0 truncate">
        <span className={cn('text-foreground', thread.unread && 'font-semibold')}>
          {thread.subject}
        </span>
        {thread.snippet ? (
          <span data-private className="ml-2">
            {thread.snippet}
          </span>
        ) : null}
      </span>
      {thread.filed ? (
        <Paperclip
          aria-label={m['dashboard.threads.hasFiles']()}
          className="ml-auto size-3.5 shrink-0"
        />
      ) : null}
    </span>
  )
}
