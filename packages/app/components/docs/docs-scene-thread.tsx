import { DashboardThreadDraft } from '@/components/dashboard/dashboard-thread-draft'
import { DashboardThreadEmail } from '@/components/dashboard/dashboard-thread-email'
import { DashboardThreadNote } from '@/components/dashboard/dashboard-thread-note'
import { DashboardThreadSide } from '@/components/dashboard/dashboard-thread-side'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_THREAD_REPLY_KEY } from '@/constants/dashboard-threads'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import {
  SITE_INBOXES_ASKED,
  SITE_INBOXES_BILLING,
  SITE_INBOXES_DRAFT,
  SITE_INBOXES_EMAIL_AGES,
  SITE_INBOXES_EMAILS,
  SITE_INBOXES_SIGN_IN,
  SITE_INBOXES_THREAD,
} from '@/constants/site-inboxes-mail'
import type { DocsSceneThreadProps } from '@/types/types/docs'
import { ArrowBendUpLeft } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { ActionButton } from '@repo/ui/components/action-button'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function DocsSceneThread({ scene, mark, step }: DocsSceneThreadProps) {
  const drafted = scene === DOCS_SCENES.THREAD_DRAFT
  const emails = drafted ? [SITE_INBOXES_ASKED] : SITE_INBOXES_EMAILS
  const ages = SITE_INBOXES_EMAIL_AGES().slice(-emails.length)
  const subject = emails[0]?.subject ?? ''

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        eyebrow={m['dashboard.thread.eyebrow']()}
        title={subject}
        description={m['dashboard.thread.description']()}
        className={DOCS_SCENE_PAGE_CLASS}
        actions={
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.THREAD_REPLY} mark={mark} step={step}>
            <ActionButton size="sm" keys={DASHBOARD_THREAD_REPLY_KEY} bind={false}>
              <ArrowBendUpLeft />
              {m['dashboard.thread.reply']()}
            </ActionButton>
          </DocsWalkthroughMark>
        }
      >
        <div className="grid gap-3">
          {emails.map((email, index) => (
            <DashboardThreadEmail
              key={email.id}
              email={email}
              subject={subject}
              open={index === emails.length - 1}
              marked={false}
              when={ages[index] ?? ''}
              actions={[]}
              onToggle={() => undefined}
            />
          ))}
          {drafted ? (
            <DocsWalkthroughMark
              id={DOCS_SCENE_MARKS.THREAD_DRAFT}
              mark={mark}
              step={step}
              className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
            >
              <DashboardThreadDraft
                draft={SITE_INBOXES_DRAFT}
                when={ages.at(-1) ?? ''}
                onOpen={() => undefined}
                onDiscard={() => undefined}
              />
            </DocsWalkthroughMark>
          ) : (
            <DocsWalkthroughMark
              id={DOCS_SCENE_MARKS.THREAD_SIDE}
              mark={mark}
              step={step}
              className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
            >
              <DashboardThreadSide
                thread={SITE_INBOXES_THREAD}
                labels={[SITE_INBOXES_BILLING, SITE_INBOXES_SIGN_IN]}
                members={[]}
                viewer=""
                menu={null}
                onMenu={() => undefined}
                onEdit={() => undefined}
                onNewLabel={() => undefined}
              >
                <section className="grid gap-3">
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
                </section>
              </DashboardThreadSide>
            </DocsWalkthroughMark>
          )}
        </div>
      </ShellPage>
    </DocsSceneWindow>
  )
}
