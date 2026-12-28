import { DashboardThreadEmail } from '@/components/dashboard/dashboard-thread-email'
import { DashboardThreadNote } from '@/components/dashboard/dashboard-thread-note'
import { SiteWindow } from '@/components/site/site-window'
import { SITE_INBOUND_EMAIL_SUBJECT } from '@/constants/site-inbound-mail'
import {
  SITE_INBOXES_EMAIL_AGES,
  SITE_INBOXES_EMAILS,
  SITE_INBOXES_THREAD,
} from '@/constants/site-inboxes-mail'
import { ChatsCircle } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function SiteInboxesThread() {
  const ages = SITE_INBOXES_EMAIL_AGES()

  return (
    <SiteWindow
      label={m['site.inboxes.threadWindow']()}
      title={
        <>
          <ChatsCircle aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{SITE_INBOUND_EMAIL_SUBJECT}</span>
        </>
      }
    >
      <div className="bg-background grid gap-3 p-3 sm:p-5">
        {SITE_INBOXES_EMAILS.map((email, index) => (
          <DashboardThreadEmail
            key={email.id}
            email={email}
            subject={SITE_INBOUND_EMAIL_SUBJECT}
            open={index === SITE_INBOXES_EMAILS.length - 1}
            marked={false}
            when={ages[index] ?? ''}
            actions={[]}
            onToggle={() => undefined}
          />
        ))}
        <div className="mt-2 grid gap-3">
          <p className="text-base font-medium">{m['dashboard.thread.notes']()}</p>
          <ul className="divide-y">
            {SITE_INBOXES_THREAD.notes.map((note) => (
              <DashboardThreadNote
                key={note.id}
                note={note}
                when={ages[0] ?? ''}
                onDelete={() => undefined}
              />
            ))}
          </ul>
        </div>
      </div>
    </SiteWindow>
  )
}
