import type { DashboardThreadDraftProps } from '@/types/interfaces/dashboard-thread'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { DASHBOARD_DRAFT_KIND_LABELS } from '@/constants/dashboard-inbox-copy'
import { DASHBOARD_INBOX_SOURCES } from '@repo/api/constants/dashboard-inboxes'
import { PencilSimple, Trash } from '@phosphor-icons/react'
import { draftAuthorOf } from '@/lib/dashboard-draft-rows'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { plainBodyOf } from '@repo/api/mail-text'

export function DashboardThreadDraft({
  draft,
  unwritable,
  when,
  onOpen,
  onDiscard,
}: DashboardThreadDraftProps) {
  const agent = draft.source === DASHBOARD_INBOX_SOURCES.AGENT
  const said = plainBodyOf(draft.text, draft.html).trim()

  return (
    <article
      aria-label={m['dashboard.thread.draftBy']({ name: draftAuthorOf(draft) })}
      className="bg-card rounded-surface grid gap-3 border border-dashed p-4"
      data-demo="thread-draft"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={agent ? 'info' : 'neutral'}>
          {m['dashboard.thread.draftKind']({
            kind: DASHBOARD_DRAFT_KIND_LABELS[draft.kind](),
          })}
        </Badge>
        <span className="text-muted-foreground text-caption min-w-0 truncate">
          {m['dashboard.thread.draftLine']({
            name: draftAuthorOf(draft),
            when,
          })}
        </span>
        <span className="ml-auto flex items-center gap-2">
          <Button type="button" size="tiny" variant="outline" onClick={onOpen}>
            <PencilSimple />
            {m['dashboard.thread.openDraft']()}
          </Button>
          <DashboardRowMenu
            label={m['dashboard.drafts.actionsFor']({ subject: draft.subject })}
            actions={[
              {
                id: 'discard',
                label: m['dashboard.drafts.discard'](),
                icon: Trash,
                destructive: true,
                reason: unwritable,
                onSelect: onDiscard,
              },
            ]}
          />
        </span>
      </div>
      {said ? (
        <p className="line-clamp-6 text-sm leading-6 [overflow-wrap:anywhere] whitespace-pre-wrap">
          {said}
        </p>
      ) : null}
    </article>
  )
}
