import type { DashboardThreadViewProps } from '@/types/interfaces/dashboard-thread'
import {
  DASHBOARD_THREAD_EDITS,
  DASHBOARD_THREAD_FORWARD_KEY,
  DASHBOARD_THREAD_MENUS,
  DASHBOARD_THREAD_PARAMS,
  DASHBOARD_THREAD_REPLY_KEY,
} from '@/constants/dashboard-threads'
import {
  DASHBOARD_THREAD_ACT_LOOKS,
  DASHBOARD_THREAD_MENU_LOOKS,
} from '@/constants/dashboard-thread-copy'
import type {
  DashboardThreadAct,
  DashboardThreadEdit,
  DashboardThreadMenu,
} from '@/types/types/dashboard-threads'
import { DashboardThreadPlaceNotice } from '@/components/dashboard/dashboard-thread-place-notice'
import { DashboardThreadRemoveDialog } from '@/components/dashboard/dashboard-thread-remove-dialog'
import { DashboardSenderDialog } from '@/components/dashboard/dashboard-sender-dialog'
import { DashboardDraftRemoveDialog } from '@/components/dashboard/dashboard-draft-remove-dialog'
import { DashboardThreadEmails } from '@/components/dashboard/dashboard-thread-emails'
import { DashboardInboxCrumbs } from '@/components/dashboard/dashboard-inbox-crumbs'
import { DashboardLabelDialog } from '@/components/dashboard/dashboard-label-dialog'
import { DashboardThreadDraft } from '@/components/dashboard/dashboard-thread-draft'
import { DashboardThreadSteps } from '@/components/dashboard/dashboard-thread-steps'
import { DashboardThreadActionsMenu } from '@/components/dashboard/dashboard-thread-actions-menu'
import { DashboardThreadMoreDrafts } from '@/components/dashboard/dashboard-thread-more-drafts'
import { DashboardThreadNotes } from '@/components/dashboard/dashboard-thread-notes'
import { DashboardThreadSide } from '@/components/dashboard/dashboard-thread-side'
import { subjectShown, threadActsFor, threadTrailOf } from '@/lib/dashboard-threads'
import { useDashboardSenderBlock } from '@/hooks/use-dashboard-sender-block'
import { useDashboardThreadChange } from '@/hooks/use-dashboard-thread-change'
import { useDashboardThreadWriter } from '@/hooks/use-dashboard-thread-writer'
import { useDashboardThreadFold } from '@/hooks/use-dashboard-thread-fold'
import { useDashboardThreadKeys } from '@/hooks/use-dashboard-thread-keys'
import { useDashboardThreadRead } from '@/hooks/use-dashboard-thread-read'
import {
  ArrowBendDoubleUpLeft,
  ArrowBendUpLeft,
  ArrowBendUpRight,
  ArrowSquareOut,
} from '@phosphor-icons/react'
import { DASHBOARD_COMPOSER } from '@/constants/dashboard-composer-late'
import type { DashboardApiThreadEmail } from '@/types/types/dashboard-api'
import type { DashboardRowAction } from '@/types/interfaces/dashboard-live'
import type { DashboardSenderChange } from '@/types/interfaces/dashboard-inboxes'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardInboxPath } from '@/constants/dashboard-inbox-tabs'
import { useDashboardMayWrite } from '@/hooks/use-dashboard-may-write'
import { useDashboardMembers } from '@/hooks/use-dashboard-members'
import { useDashboardShown } from '@/hooks/use-dashboard-shown'
import { answersMany, startOfDraft } from '@/lib/dashboard-letters'
import { senderToBlock } from '@/lib/dashboard-blocked-senders'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'
import { blockedEntryOf } from '@repo/api/mail-address'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DashboardWriteButton } from '@/components/dashboard/dashboard-write-button'
import { threadEmailPath } from '@/lib/dashboard-thread-email'
import { dashboardAgo } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { valuesOf } from '@repo/api/constants/sets'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Suspense, useRef, useState } from 'react'

export function DashboardThreadView({ thread, inbox, emails }: DashboardThreadViewProps) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const [asked] = useState(() => params.get(DASHBOARD_THREAD_PARAMS.DRAFT))
  const trail = threadTrailOf(state)
  const viewer = useDashboardWorkspace().data?.viewer.email ?? ''
  const members = useDashboardMembers().data?.data ?? []
  const { change } = useDashboardThreadChange()
  const fold = useDashboardThreadFold(emails, params.get(DASHBOARD_THREAD_PARAMS.EMAIL))
  const writer = useDashboardThreadWriter(thread, inbox?.address, asked)
  const shown = useDashboardShown()
  const mayWrite = useDashboardMayWrite()
  const left = useRef(false)
  const [menu, setMenu] = useState<DashboardThreadMenu | null>(null)
  const [removing, setRemoving] = useState(false)
  const [labelling, setLabelling] = useState(false)
  const [discarding, setDiscarding] = useState<string | null>(null)
  const [judging, setJudging] = useState<DashboardSenderChange | null>(null)
  const senders = useDashboardSenderBlock(thread.inboxId)
  const { writing } = writer
  const labels = inbox?.labels ?? []
  const { answered } = emails
  const written = emails.emails.find(({ id }) => id === writing?.start.emailId)
  const own = inbox?.address
  const sender = senderToBlock(answered, inbox)
  const blocked = sender ? blockedEntryOf(inbox?.blocked ?? [], sender) : null
  const spam = thread.folder === DASHBOARD_INBOX_FOLDERS.SPAM
  const unwritable = mayWrite ? undefined : m['dashboard.composer.readOnly']()
  useDashboardThreadRead(thread, left)

  const back = () => {
    void navigate(trail?.list ?? dashboardInboxPath(thread.inboxId), { viewTransition: true })
  }

  const edit = async (next: DashboardThreadEdit) => {
    const leaves = next.folder !== undefined || next.read === false
    if (leaves) left.current = true
    const done = await change([thread], next)
    if (!leaves || !done) left.current = false
    else if (shown.current) back()
  }

  const act = (name: DashboardThreadAct) => {
    const next = DASHBOARD_THREAD_EDITS[name]
    if (next) void edit(next)
    else setRemoving(true)
  }

  const judge = (change: DashboardSenderChange) =>
    senders.apply(change, async () => {
      setJudging(null)
      const { INBOX, SPAM } = DASHBOARD_INBOX_FOLDERS
      if (change.moves) await edit({ folder: change.blocks ? SPAM : INBOX })
    })

  const unblock = blocked
    ? () => setJudging({ entry: blocked, blocks: false, moves: spam })
    : null

  const actionsOf = (email: DashboardApiThreadEmail): DashboardRowAction[] => [
    {
      id: 'reply',
      icon: ArrowBendUpLeft,
      label: m['dashboard.thread.reply'](),
      reason: unwritable,
      onSelect: () => writer.reply(email, false),
    },
    ...(own !== undefined && answersMany(email, own)
      ? [
          {
            id: 'reply-all',
            icon: ArrowBendDoubleUpLeft,
            label: m['dashboard.thread.replyAll'](),
            reason: unwritable,
            onSelect: () => writer.reply(email, true),
          },
        ]
      : []),
    {
      id: 'forward',
      icon: ArrowBendUpRight,
      label: m['dashboard.thread.forward'](),
      reason: unwritable,
      onSelect: () => writer.forward(email),
    },
    {
      id: 'open',
      icon: ArrowSquareOut,
      label: m['dashboard.thread.openEmail'](),
      onSelect: () => void navigate(threadEmailPath(email), { viewTransition: true }),
    },
  ]

  useDashboardThreadKeys(
    {
      ...Object.fromEntries(
        threadActsFor([thread])
          .filter((name) => DASHBOARD_THREAD_ACT_LOOKS[name].keys !== '')
          .map((name) => [DASHBOARD_THREAD_ACT_LOOKS[name].keys, () => act(name)]),
      ),
      ...Object.fromEntries(
        valuesOf(DASHBOARD_THREAD_MENUS).map((name) => [
          DASHBOARD_THREAD_MENU_LOOKS[name].keys,
          () => setMenu(name),
        ]),
      ),
      [DASHBOARD_THREAD_FORWARD_KEY]: () => {
        if (answered && mayWrite) writer.forward(answered)
      },
    },
    writing !== null,
  )

  return (
    <DashboardInboxCrumbs inbox={inbox}>
      <ShellPage
        eyebrow={m['dashboard.thread.eyebrow']()}
        title={<span className="[overflow-wrap:anywhere]">{subjectShown(thread.subject)}</span>}
        description={m['dashboard.thread.description']()}
        actions={
          <>
            <DashboardThreadSteps id={thread.id} trail={trail} paused={writing !== null} />
            <DashboardThreadActionsMenu
              thread={thread}
              unwritable={unwritable}
              onReplyAll={
                answered && own !== undefined && answersMany(answered, own)
                  ? () => writer.reply(answered, true)
                  : null
              }
              onForward={answered && inbox ? () => writer.forward(answered) : null}
              onBlock={
                sender && !blocked
                  ? () => setJudging({ entry: sender, blocks: true, moves: !spam })
                  : null
              }
              onUnblock={unblock}
              onAct={act}
              onMenu={setMenu}
            />
            <DashboardWriteButton
              keys={DASHBOARD_THREAD_REPLY_KEY}
              bind={writing === null}
              data-demo="reply"
              disabled={!answered || !inbox}
              onClick={() => {
                if (answered) writer.reply(answered, false)
              }}
            >
              <ArrowBendUpLeft />
              {m['dashboard.thread.reply']()}
            </DashboardWriteButton>
          </>
        }
      >
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid min-w-0 gap-3">
            <DashboardThreadPlaceNotice
              thread={thread}
              blocked={blocked}
              onEdit={(next) => void edit(next)}
              onUnblock={() => unblock?.()}
            />
            <DashboardThreadEmails
              thread={thread}
              emails={emails}
              fold={fold}
              landing={asked === null ? fold.landing : null}
              actionsOf={actionsOf}
            />
            {thread.openDrafts
              .filter(({ id }) => id !== writing?.draftId)
              .map((draft) => (
                <DashboardThreadDraft
                  key={draft.id}
                  draft={draft}
                  unwritable={unwritable}
                  when={dashboardAgo(draft.updatedAt)}
                  onOpen={() => writer.open(startOfDraft(draft))}
                  onDiscard={() => setDiscarding(draft.id)}
                />
              ))}
            <DashboardThreadMoreDrafts thread={thread} />
            {writing && inbox ? (
              <section
                aria-label={m['dashboard.thread.yourEmail']()}
                className="bg-card rounded-surface scroll-mb-6 border p-4"
              >
                <Suspense fallback={<Skeleton className="rounded-surface h-64 w-full" />}>
                  <DASHBOARD_COMPOSER
                    key={writing.turn}
                    ref={writer.composer}
                    inbox={inbox}
                    start={writing.start}
                    answered={written}
                    onDraft={writer.drafted}
                    onSent={writer.done}
                    onClose={writer.done}
                  />
                </Suspense>
              </section>
            ) : null}
          </div>
          <DashboardThreadSide
            thread={thread}
            labels={labels}
            members={members}
            viewer={viewer}
            menu={menu}
            onMenu={setMenu}
            onEdit={(next) => void edit(next)}
            onNewLabel={() => setLabelling(true)}
          >
            <DashboardThreadNotes thread={thread} />
          </DashboardThreadSide>
        </div>
        <DashboardThreadRemoveDialog
          threads={removing ? [thread] : []}
          onClose={() => setRemoving(false)}
          onRemoved={() => {
            left.current = true
            writer.composer.current?.close()
            back()
          }}
        />
        <DashboardDraftRemoveDialog draftId={discarding} onClose={() => setDiscarding(null)} />
        <DashboardSenderDialog
          change={judging}
          busy={senders.busy}
          onClose={() => setJudging(null)}
          onConfirm={(change) => void judge(change)}
        />
        <DashboardLabelDialog
          inboxId={thread.inboxId}
          labels={labels}
          label={null}
          open={labelling}
          onOpenChange={setLabelling}
          onSaved={(label) => void edit({ addLabels: [label.id] })}
        />
      </ShellPage>
    </DashboardInboxCrumbs>
  )
}
