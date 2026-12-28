import { DashboardThreadDraft } from '@/components/dashboard/dashboard-thread-draft'
import { DashboardThreadEmail } from '@/components/dashboard/dashboard-thread-email'
import { SiteWindow } from '@/components/site/site-window'
import {
  SITE_INBOXES_ASKED,
  SITE_INBOXES_DRAFT,
  SITE_INBOXES_DRAFTED_SUBJECT,
} from '@/constants/site-inboxes-mail'
import { ChatsCircle } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function SiteInboxesDraft() {
  return (
    <SiteWindow
      label={m['site.inboxes.agentWindow']()}
      className="text-foreground shadow-overlay"
      title={
        <>
          <ChatsCircle aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{SITE_INBOXES_DRAFTED_SUBJECT}</span>
        </>
      }
    >
      <div className="bg-background grid gap-3 p-3 sm:p-5">
        <DashboardThreadEmail
          open
          email={SITE_INBOXES_ASKED}
          subject={SITE_INBOXES_DRAFTED_SUBJECT}
          marked={false}
          when={m['homepage.console.sentMinutes']({ count: 2 })}
          actions={[]}
          onToggle={() => undefined}
        />
        <DashboardThreadDraft
          draft={SITE_INBOXES_DRAFT}
          when={m['homepage.send.now']()}
          onOpen={() => undefined}
          onDiscard={() => undefined}
        />
      </div>
    </SiteWindow>
  )
}
