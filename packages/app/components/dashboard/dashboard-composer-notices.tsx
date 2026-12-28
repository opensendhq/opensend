import type { DashboardComposerNoticesProps } from '@/types/interfaces/dashboard-composer'
import { DashboardComposerChoice } from '@/components/dashboard/dashboard-composer-choice'
import { DASHBOARD_LETTER_HOLDS } from '@/constants/dashboard-letter'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { m } from '@repo/messages/paraglide/messages'
import { PageLink } from '@repo/ui/components/page-link'
import { draftAuthorOf } from '@/lib/dashboard-draft-rows'
import { NOTICE_TEXT_CLASS, STATUS_TONES } from '@repo/ui/constants/ui'
import { threadPath } from '@/lib/dashboard-threads'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { Warning } from '@phosphor-icons/react'
import { useLocation } from 'react-router'

export function DashboardComposerNotices({ composer }: DashboardComposerNoticesProps) {
  const { hold, draft, busy, unsaved, mayWrite, signedOut, keepMine, takeTheirs } = composer
  const { pathname, search } = useLocation()
  const { RIVAL, GONE, SENT } = DASHBOARD_LETTER_HOLDS
  const thread = draft?.threadId ? threadPath(draft.threadId) : pathname

  if (hold?.kind === SENT) {
    return (
      <Notice tone={STATUS_TONES.MUTED}>
        <span className={NOTICE_TEXT_CLASS}>{m['dashboard.composer.alreadySent']()}</span>
        {unsaved ? (
          <DashboardComposerChoice busy={busy} onChoose={keepMine}>
            {m['dashboard.composer.goneKeep']()}
          </DashboardComposerChoice>
        ) : null}
        {thread === pathname ? null : (
          <Button asChild size="tiny" variant="outline">
            <PageLink to={thread}>{m['dashboard.composer.openThread']()}</PageLink>
          </Button>
        )}
      </Notice>
    )
  }

  if (!mayWrite) {
    return (
      <Notice tone={STATUS_TONES.MUTED}>
        <span className={NOTICE_TEXT_CLASS}>{m['dashboard.composer.readOnly']()}</span>
      </Notice>
    )
  }

  if (hold?.kind === GONE) {
    return (
      <Notice tone={STATUS_TONES.WARN} icon={Warning}>
        <span className={NOTICE_TEXT_CLASS}>{m['dashboard.composer.gone']()}</span>
        <DashboardComposerChoice busy={busy} onChoose={keepMine}>
          {m['dashboard.composer.goneKeep']()}
        </DashboardComposerChoice>
      </Notice>
    )
  }

  if (hold?.draft) {
    const rival = hold.kind === RIVAL
    return (
      <Notice tone={STATUS_TONES.WARN} icon={Warning}>
        <span className={NOTICE_TEXT_CLASS}>
          {rival
            ? m['dashboard.composer.rival']({ name: draftAuthorOf(hold.draft) })
            : m['dashboard.composer.changed']()}
        </span>
        <DashboardComposerChoice disabled={busy} onChoose={takeTheirs}>
          {rival ? m['dashboard.composer.rivalOpen']() : m['dashboard.composer.changedOpen']()}
        </DashboardComposerChoice>
        <DashboardComposerChoice busy={busy} onChoose={keepMine}>
          {rival ? m['dashboard.composer.rivalReplace']() : m['dashboard.composer.changedKeep']()}
        </DashboardComposerChoice>
      </Notice>
    )
  }

  if (signedOut) {
    return (
      <Notice tone={STATUS_TONES.WARN} icon={Warning}>
        <span className={NOTICE_TEXT_CLASS}>{m['dashboard.composer.signedOut']()}</span>
        <Button asChild size="tiny" variant="outline">
          <a href={dashboardSignInPath(`${pathname}${search}`)} target="_blank" rel="noreferrer">
            {m['dashboard.composer.signIn']()}
          </a>
        </Button>
      </Notice>
    )
  }

  return null
}
