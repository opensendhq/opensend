import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { dashboardAgo } from '@/lib/dashboard-format'
import { subjectShown, threadPath } from '@/lib/dashboard-threads'
import type { DashboardDraftItem } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardApiDraftSummary } from '@/types/types/dashboard-api'
import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_INBOX_SOURCES,
} from '@repo/api/constants/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { BULK_ACTION_KINDS } from '@repo/ui/constants/ui'
import type { BulkAction } from '@repo/ui/types/interfaces/ui'
import { Trash } from '@phosphor-icons/react'

export const draftAuthorOf = ({
  source,
  author,
}: Pick<DashboardApiDraftSummary, 'source' | 'author'>): string =>
  source === DASHBOARD_INBOX_SOURCES.AGENT
    ? m['dashboard.drafts.byAgent']()
    : (author ?? m['dashboard.drafts.byApi']())

export const draftRowOf = (draft: DashboardApiDraftSummary): DashboardDraftItem => ({
  id: draft.id,
  threadId: draft.threadId,
  kind: draft.kind,
  to: draft.to.join(', ') || m['dashboard.drafts.toNobody'](),
  subject: subjectShown(draft.subject),
  snippet: draft.snippet,
  author: draftAuthorOf(draft),
  byAgent: draft.source === DASHBOARD_INBOX_SOURCES.AGENT,
  edited: dashboardAgo(draft.updatedAt),
})

export const draftHref = ({
  id,
  threadId,
  kind,
}: Pick<DashboardDraftItem, 'id' | 'threadId' | 'kind'>): string =>
  threadId && kind !== DASHBOARD_DRAFT_KINDS.NEW
    ? threadPath(threadId, { draftId: id })
    : dashboardPath(DASHBOARD_SCREENS.DRAFT, id)

export const draftsBulkActions = (count: number, onRun: () => Promise<void>): BulkAction[] => {
  const one = count === 1
  return [
    {
      id: 'discard',
      label: m['dashboard.drafts.discardAll'](),
      icon: Trash,
      kind: BULK_ACTION_KINDS.DESTRUCTIVE,
      keepSelection: true,
      confirm: {
        title: one
          ? m['dashboard.drafts.discardTitle']()
          : m['dashboard.drafts.discardManyTitle']({ count: count.toLocaleString(getLocale()) }),
        description: one
          ? m['dashboard.drafts.discardWarning']()
          : m['dashboard.drafts.discardManyWarning'](),
        actionLabel: one ? m['dashboard.drafts.discard']() : m['dashboard.drafts.discardAll'](),
      },
      onRun,
    },
  ]
}
