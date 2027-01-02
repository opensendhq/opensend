import { getLocale } from '@repo/messages/paraglide/runtime'
import type { DashboardThreadEmailsProps } from '@/types/interfaces/dashboard-thread'
import {
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
  DASHBOARD_RETRY_LABEL,
} from '@/constants/dashboard-live'
import { DashboardThreadEmail } from '@/components/dashboard/dashboard-thread-email'
import { ArrowsOutLineVertical, EnvelopeSimple } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { TONE_VALUES } from '@repo/ui/constants/ui'
import { subjectShown } from '@/lib/dashboard-threads'
import { dashboardAgo } from '@/lib/dashboard-format'
import { Button } from '@repo/ui/components/button'

export function DashboardThreadEmails({
  thread,
  emails,
  fold,
  landing,
  actionsOf,
}: DashboardThreadEmailsProps) {
  const subject = subjectShown(thread.subject)

  if (emails.isError) {
    return (
      <EmptySlot
        framed
        tone={TONE_VALUES.SEARCH}
        title={DASHBOARD_NOT_LOADED_TITLE()}
        description={DASHBOARD_NOT_LOADED_DESCRIPTION()}
        action={{ label: DASHBOARD_RETRY_LABEL(), onClick: emails.refetch, retry: true }}
      />
    )
  }

  if (emails.isPending) {
    return (
      <div className="grid gap-3" aria-busy>
        <Skeleton className="rounded-surface h-16 w-full" />
        <Skeleton className="rounded-surface h-64 w-full" />
      </div>
    )
  }

  if (emails.emails.length === 0) {
    return (
      <EmptySlot
        framed
        icon={EnvelopeSimple}
        title={m['dashboard.thread.noEmails']()}
        description={m['dashboard.thread.noEmailsLine']()}
      />
    )
  }

  return (
    <div className="grid gap-3" data-demo="thread-emails">
      {emails.earlier > 0 ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="justify-self-start"
          isLoading={emails.isLoading}
          onClick={emails.showEarlier}
        >
          <ArrowsOutLineVertical />
          {emails.earlier === 1
            ? m['dashboard.thread.oneEarlier']()
            : m['dashboard.thread.earlier']({ count: emails.earlier.toLocaleString(getLocale()) })}
        </Button>
      ) : null}
      {emails.emails.map((email) => (
        <DashboardThreadEmail
          key={email.id}
          email={email}
          subject={subject}
          open={fold.isOpen(email.id)}
          marked={email.id === landing}
          when={dashboardAgo(email.createdAt)}
          actions={actionsOf(email)}
          onToggle={() => fold.toggle(email.id)}
        />
      ))}
    </div>
  )
}
