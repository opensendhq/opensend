import type { DashboardThreadEmailProps } from '@/types/interfaces/dashboard-thread'
import { DashboardThreadBody } from '@/components/dashboard/dashboard-thread-body'
import { DASHBOARD_INBOX_SOURCES } from '@repo/api/constants/dashboard-inboxes'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { dashboardMoment } from '@/lib/dashboard-format'
import { DASHBOARD_THREAD_UPPER_HALF } from '@/constants/dashboard-threads'
import { DASHBOARD_EMAIL_LOOKS } from '@/constants/dashboard-live'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import { bareAddressOf } from '@repo/api/mail-address'
import { m } from '@repo/messages/paraglide/messages'
import { personNameOf } from '@/lib/dashboard-threads'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'
import { snippetOf } from '@repo/api/mail-text'
import { cn } from '@repo/ui/lib/utils'
import { useCallback, useMemo } from 'react'

export function DashboardThreadEmail({
  email,
  subject,
  open,
  marked,
  when,
  actions,
  onToggle,
}: DashboardThreadEmailProps) {
  const name = personNameOf(email.from)
  const address = bareAddressOf(email.from)
  const look = email.status ? DASHBOARD_EMAIL_LOOKS()[email.status] : null
  const people = [
    m['dashboard.thread.to']({ people: email.to.join(', ') }),
    ...(email.cc.length > 0 ? [m['dashboard.thread.cc']({ people: email.cc.join(', ') })] : []),
    ...(email.bcc.length > 0 ? [m['dashboard.thread.bcc']({ people: email.bcc.join(', ') })] : []),
  ]
  const snippet = useMemo(() => snippetOf(email.text, email.html), [email.text, email.html])
  const show = useCallback((card: HTMLElement | null) => {
    const low = card && card.getBoundingClientRect().top > innerHeight * DASHBOARD_THREAD_UPPER_HALF
    if (low) card.scrollIntoView({ block: 'start' })
  }, [])

  return (
    <article
      ref={marked ? show : undefined}
      aria-label={m['dashboard.thread.emailFrom']({ name })}
      className="bg-card rounded-surface @container scroll-mt-6 overflow-hidden border"
      data-demo="thread-email"
    >
      <header className="flex items-start gap-3 p-4">
        <EntityAvatar id={address} name={name} className="mt-0.5 size-7 shrink-0" />
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="focus-visible:ring-ring min-w-0 flex-1 cursor-pointer rounded-sm text-left focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="min-w-0 truncate text-sm font-medium">{name}</span>
            {name === address ? null : (
              <span className="text-muted-foreground text-caption min-w-0 shrink-[9999] truncate">
                {address}
              </span>
            )}
          </span>
          <span
            className={cn(
              'text-muted-foreground text-caption block',
              open ? '[overflow-wrap:anywhere]' : 'truncate',
            )}
          >
            <time dateTime={email.createdAt} className="tabular-nums @md:hidden">
              {`${when} · `}
            </time>
            {open ? people.join(' · ') : snippet}
          </span>
        </button>
        <span className="flex shrink-0 items-center gap-2">
          {email.source === DASHBOARD_INBOX_SOURCES.AGENT ? (
            <Badge variant="info">{m['dashboard.drafts.byAgent']()}</Badge>
          ) : null}
          {look ? <Badge variant={look.badge}>{look.label}</Badge> : null}
          <Hint label={dashboardMoment(email.createdAt)}>
            <time
              dateTime={email.createdAt}
              className="text-muted-foreground text-caption hidden tabular-nums @md:inline"
            >
              {when}
            </time>
          </Hint>
          <DashboardRowMenu
            label={m['dashboard.thread.actionsFor']({ name })}
            actions={actions}
          />
        </span>
      </header>
      {open ? <DashboardThreadBody email={email} subject={subject} /> : null}
    </article>
  )
}
